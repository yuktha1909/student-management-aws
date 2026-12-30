import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { loadSettings } from '../src/config/settings.js';
import { createPool } from '../src/config/database.js';
import { createApp } from '../src/app.js';

const settings = { ...loadSettings(), cookieSecure: true, resetMinimumWait: 0 };
const pool = createPool(settings.database);
const suffix = `${Date.now()}@api-test.invalid`;
const asha = { fullName: 'Asha Rao', email: `reset-asha-${suffix}`, password: 'password-123' };
const ben = { fullName: 'Ben Lee', email: `reset-ben-${suffix}`, password: 'password-456' };
const emails = [asha.email, ben.email];
const servers = [];
let sent; // emails the app tried to send
let send;

// Keeps emails in a list, so these tests never contact a real provider.
const mailService = { sendPasswordReset: async (email, link) => { sent.push({ email, link }); } };

// Each server has its own attempt limits, so the tests do not affect each other.
async function startServer(mail = mailService, extra = {}) {
  const server = createApp(pool, { ...settings, ...extra }, mail).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  servers.push(server);
  return async (path, body, origin = settings.appOrigin) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/auth${path}`, {
      method: 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const text = await response.text();
    return { status: response.status, text, body: text ? JSON.parse(text) : null };
  };
}

const tokenFrom = ({ link }) => link.split('#token=')[1];
const login = (user, password = user.password) => send('/login', { email: user.email, password });
const savedReset = async (user) => (await pool.query(
  'SELECT r.* FROM password_resets r JOIN users u USING (user_id) WHERE u.email = $1', [user.email],
)).rows[0];

async function askForToken(user) {
  assert.equal((await send('/forgot-password', { email: user.email })).status, 200);
  return tokenFrom(sent.at(-1));
}

before(async () => {
  send = await startServer();
  for (const user of [asha, ben]) assert.equal((await send('/register', user)).status, 201);
});

beforeEach(async () => {
  sent = [];
  send = await startServer();
  await pool.query(
    'DELETE FROM password_resets WHERE user_id IN (SELECT user_id FROM users WHERE email = ANY($1))', [emails],
  );
});

// Removes only the accounts this file created. Their reset rows go with them.
after(async () => {
  await pool.query('DELETE FROM users WHERE email = ANY($1)', [emails]);
  servers.forEach((server) => server.close());
  await pool.end();
});

test('reset: a link changes the password once, and only for that student', async () => {
  const token = await askForToken(asha);
  assert.equal(sent[0].email, asha.email);
  assert.ok(sent[0].link.startsWith(`${settings.appOrigin}/reset-password#token=`));

  assert.equal((await send('/reset-password', { token, password: 'new-password-1' })).status, 204);
  assert.equal((await login(asha)).status, 401); // the old password stops working
  asha.password = 'new-password-1';
  assert.equal((await login(asha)).status, 200);
  assert.equal((await login(ben)).status, 200); // nobody else is affected

  const again = await send('/reset-password', { token, password: 'new-password-2' });
  assert.equal(again.status, 400);
  assert.equal((await login(asha)).status, 200);
});

test('reset: the database has only a hash that expires in 20 minutes', async () => {
  const token = await askForToken(asha);
  assert.match(token, /^[\w-]{43}$/); // 32 random bytes
  const row = await savedReset(asha);
  assert.equal(row.token_hash, createHash('sha256').update(token).digest('hex'));
  assert.ok(!JSON.stringify(row).includes(token));
  assert.equal(row.expires_at - row.requested_at, 20 * 60 * 1000);
});

test('reset: known, unknown and repeated emails get the same reply', async () => {
  const known = await send('/forgot-password', { email: asha.email.toUpperCase() });
  const repeated = await send('/forgot-password', { email: asha.email });
  const unknown = await send('/forgot-password', { email: `nobody-${suffix}` });
  assert.equal(known.status, 200);
  assert.deepEqual([repeated, unknown], [known, known]);
  assert.equal(sent.length, 1); // one email in 5 minutes, and none to strangers
});

test('reset: every reply takes at least the minimum time', async () => {
  const slow = await startServer(mailService, { resetMinimumWait: 300 });
  for (const email of [asha.email, `nobody-${suffix}`]) {
    const started = performance.now();
    await slow('/forgot-password', { email });
    assert.ok(performance.now() - started >= 290, email);
  }
});

test('reset: a new request replaces the old link after 5 minutes', async () => {
  const oldToken = await askForToken(asha);
  await pool.query(
    "UPDATE password_resets SET requested_at = requested_at - INTERVAL '6 minutes' WHERE user_id = $1",
    [(await savedReset(asha)).user_id],
  );
  const newToken = await askForToken(asha);
  assert.equal((await send('/reset-password', { token: oldToken, password: 'new-password-3' })).status, 400);
  assert.equal((await send('/reset-password', { token: newToken, password: 'new-password-3' })).status, 204);
  asha.password = 'new-password-3';
});

test('reset: expired, unknown and badly formed links give the same error', async () => {
  const token = await askForToken(asha);
  await pool.query(
    "UPDATE password_resets SET requested_at = requested_at - INTERVAL '21 minutes', expires_at = expires_at - INTERVAL '21 minutes' WHERE user_id = $1",
    [(await savedReset(asha)).user_id],
  );
  const replies = [];
  for (const bad of [token, 'A'.repeat(43), 'short', '', null, { a: 1 }, ['x']]) {
    replies.push(await send('/reset-password', { token: bad, password: 'new-password-4' }));
  }
  for (const reply of replies) assert.deepEqual(reply, replies[0]);
  assert.equal(replies[0].status, 400);
  assert.equal((await login(asha)).status, 200);
});

test('reset: a weak password is refused and does not use up the link', async () => {
  const token = await askForToken(ben);
  for (const password of ['short', 'é'.repeat(37), null]) {
    const reply = await send('/reset-password', { token, password });
    assert.equal(reply.status, 400);
    assert.ok(reply.body.errors.password);
  }
  assert.equal((await send('/reset-password', { token, password: 'new-password-5' })).status, 204);
  ben.password = 'new-password-5';
});

test('reset: two requests at the same moment cannot both use one link', async () => {
  const token = await askForToken(ben);
  const passwords = ['race-password-1', 'race-password-2'];
  const replies = await Promise.all(passwords.map((password) => send('/reset-password', { token, password })));
  assert.deepEqual(replies.map((reply) => reply.status).sort(), [204, 400]);
  ben.password = passwords[replies.findIndex((reply) => reply.status === 204)];
  assert.equal((await login(ben)).status, 200);
});

test('reset: invalid email gives 400 and another website gives 403', async () => {
  for (const email of ['not-an-email', '', null, 'a@b.com,c@d.com', 'a@b.com\r\nBcc: c@d.com']) {
    assert.ok((await send('/forgot-password', { email })).body.errors.email);
  }
  assert.equal(sent.length, 0);
  const evil = 'https://evil.example';
  assert.equal((await send('/forgot-password', { email: asha.email }, evil)).status, 403);
  assert.equal((await send('/reset-password', { token: 'x', password: 'y' }, evil)).status, 403);
});

test('reset: requests are limited to 5, and wrong links to 20', async () => {
  for (let i = 0; i < 5; i += 1) {
    assert.equal((await send('/forgot-password', { email: `nobody-${suffix}` })).status, 200);
  }
  assert.equal((await send('/forgot-password', { email: `nobody-${suffix}` })).status, 429);
  for (let i = 0; i < 20; i += 1) await send('/reset-password', { token: 'x', password: 'y' });
  assert.equal((await send('/reset-password', { token: 'x', password: 'y' })).status, 429);
  assert.equal((await login(ben)).status, 200); // login has its own limit
});

test('reset: a failed email looks normal and logs nothing private', async (t) => {
  const logged = [];
  t.mock.method(console, 'error', (...values) => logged.push(values.join(' ')));
  let link;
  const broken = await startServer({
    sendPasswordReset: async (email, sentLink) => {
      link = sentLink;
      throw Object.assign(new Error(`Could not send ${sentLink} to ${email}`), { code: 'EAUTH' });
    },
  });
  const reply = await broken('/forgot-password', { email: asha.email });
  assert.deepEqual(reply, await broken('/forgot-password', { email: `nobody-${suffix}` }));
  assert.deepEqual(logged, ['Password reset email failed: EAUTH']);
  assert.ok(link);
});

test('reset: without email settings, everyone gets the same 503', async () => {
  const noMail = await startServer(null);
  const reply = await noMail('/forgot-password', { email: asha.email });
  assert.equal(reply.status, 503);
  assert.deepEqual(reply, await noMail('/forgot-password', { email: `nobody-${suffix}` }));
});
