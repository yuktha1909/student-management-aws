import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { loadSettings } from '../src/config/settings.js';
import { createPool } from '../src/config/database.js';
import { createApp } from '../src/app.js';

const settings = { ...loadSettings(), cookieSecure: true };
const pool = createPool(settings.database);
const suffix = `${Date.now()}@api-test.invalid`;
const asha = { fullName: 'Asha Rao', email: `asha-${suffix}`, password: 'password-123' };
const ben = { fullName: 'Ben Lee', email: `ben-${suffix}`, password: 'password-456' };
const profile = { school: 'Lincoln High', grade: 10, gpa: 3.75 };
const servers = [];
let baseUrl;
let ashaId;
let ashaCookie;
let benCookie;

async function startServer() {
  const server = createApp(pool, settings).listen(0, '127.0.0.1'); // 0 = any free port
  await new Promise((resolve) => server.once('listening', resolve));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}`;
}

async function send(method, path, { body, cookie, origin = settings.appOrigin, url = baseUrl } = {}) {
  const headers = {};
  if (origin) headers.Origin = origin;
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(url + path, {
    method,
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await response.text();
  return {
    status: response.status,
    body: text ? JSON.parse(text) : null,
    text,
    setCookie: response.headers.get('set-cookie'),
    cacheControl: response.headers.get('cache-control'),
  };
}

const cookieFrom = (response) => response.setCookie.split(';')[0];

before(async () => {
  baseUrl = await startServer();
});

// Removes only the accounts this file created.
after(async () => {
  const emails = [asha.email, ben.email];
  await pool.query(
    'DELETE FROM student_profiles WHERE user_id IN (SELECT user_id FROM users WHERE email = ANY($1))',
    [emails],
  );
  await pool.query('DELETE FROM users WHERE email = ANY($1)', [emails]);
  servers.forEach((server) => server.close());
  await pool.end();
});

test('register: succeeds without revealing the password or hash', async () => {
  const response = await send('POST', '/api/auth/register', { body: asha });
  assert.equal(response.status, 201);
  assert.deepEqual(Object.keys(response.body.user), ['userId', 'fullName', 'email']);
  ashaId = response.body.user.userId;
  assert.equal((await send('POST', '/api/auth/register', { body: ben })).status, 201);
});

test('register: duplicate gives 409, invalid gives 400 with field errors', async () => {
  const duplicate = { ...asha, email: asha.email.toUpperCase() };
  assert.equal((await send('POST', '/api/auth/register', { body: duplicate })).status, 409);
  const invalid = await send('POST', '/api/auth/register', { body: {} });
  assert.equal(invalid.status, 400);
  assert.deepEqual(Object.keys(invalid.body.errors), ['fullName', 'email', 'password']);
});

test('login: wrong password and unknown email look identical', async () => {
  const wrong = await send('POST', '/api/auth/login', { body: { ...asha, password: 'wrong-password' } });
  const unknown = await send('POST', '/api/auth/login', {
    body: { email: 'nobody@api-test.invalid', password: 'wrong-password' },
  });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(wrong.text, unknown.text);
  const wrongTypes = await send('POST', '/api/auth/login', { body: { email: {}, password: 1 } });
  assert.equal(wrongTypes.status, 401);
});

test('login: sets a protected cookie and keeps the token out of the body', async () => {
  const response = await send('POST', '/api/auth/login', { body: asha });
  assert.equal(response.status, 200);
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/api']) {
    assert.ok(response.setCookie.includes(flag), flag);
  }
  ashaCookie = cookieFrom(response);
  assert.equal(response.text.includes(ashaCookie.replace('token=', '')), false);
  benCookie = cookieFrom(await send('POST', '/api/auth/login', { body: ben }));
});

test('protected addresses refuse missing, forged and expired tokens', async () => {
  const forged = jwt.sign({}, 'x'.repeat(40), { subject: String(ashaId) });
  const expired = jwt.sign({}, settings.jwtSecret, { subject: String(ashaId), expiresIn: -10 });
  const unsigned = jwt.sign({}, '', { algorithm: 'none', subject: String(ashaId) });
  for (const token of [null, 'rubbish', forged, expired, unsigned]) {
    const cookie = token && `token=${token}`;
    assert.equal((await send('GET', '/api/profile', { cookie })).status, 401);
  }
  assert.equal((await send('GET', '/api/career-interests')).status, 401);
  assert.equal((await send('POST', '/api/profile', { body: profile })).status, 401);
  assert.equal((await send('PUT', '/api/profile', { body: profile })).status, 401);
});

test('CSRF: POST and PUT from another or a missing origin gives 403', async () => {
  for (const origin of ['https://evil.example', null]) {
    const options = { origin, cookie: ashaCookie, body: profile };
    assert.equal((await send('POST', '/api/profile', options)).status, 403);
    assert.equal((await send('PUT', '/api/profile', options)).status, 403);
  }
});

test('profile: create, view, and refuse a second one', async () => {
  const { body } = await send('GET', '/api/career-interests', { cookie: ashaCookie });
  assert.ok(body.careerInterests.length > 0);
  const career = body.careerInterests[0];
  const valid = { ...profile, careerInterestId: career.id };

  assert.equal((await send('GET', '/api/profile', { cookie: ashaCookie })).status, 404);

  const invalid = await send('POST', '/api/profile', {
    cookie: ashaCookie, body: { school: '', grade: 13, gpa: 4.5, careerInterestId: 0 },
  });
  assert.equal(invalid.status, 400);
  assert.deepEqual(Object.keys(invalid.body.errors), ['school', 'grade', 'gpa', 'careerInterestId']);

  const created = await send('POST', '/api/profile', { cookie: ashaCookie, body: valid });
  assert.equal(created.status, 201);

  const viewed = await send('GET', '/api/profile', { cookie: ashaCookie });
  assert.equal(viewed.status, 200);
  assert.equal(viewed.cacheControl, 'no-store');
  assert.equal(viewed.body.profile.gpa, 3.75);
  assert.equal(viewed.body.profile.careerInterest, career.name);

  assert.equal((await send('POST', '/api/profile', { cookie: ashaCookie, body: valid })).status, 409);
});

test('students can access only their own profile', async () => {
  // Ben has no profile, and asking for Asha's ID makes no difference.
  const peek = await send('GET', `/api/profile?userId=${ashaId}`, { cookie: benCookie });
  assert.equal(peek.status, 404);
  // There is nothing for Ben to edit yet either.
  const { body: list } = await send('GET', '/api/career-interests', { cookie: benCookie });
  const early = { ...profile, careerInterestId: list.careerInterests[0].id };
  assert.equal((await send('PUT', '/api/profile', { cookie: benCookie, body: early })).status, 404);

  // Ben sends Asha's ID in the form: the profile must still be Ben's.
  const { body } = await send('GET', '/api/career-interests', { cookie: benCookie });
  const created = await send('POST', '/api/profile', {
    cookie: benCookie,
    body: { ...profile, school: 'Ben School', careerInterestId: body.careerInterests[0].id, userId: ashaId },
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.profile.email, ben.email);

  const ashaView = await send('GET', '/api/profile', { cookie: ashaCookie });
  assert.equal(ashaView.body.profile.school, 'Lincoln High');
});

test('edit: saves changes and rejects invalid values', async () => {
  const { body } = await send('GET', '/api/career-interests', { cookie: ashaCookie });
  const career = body.careerInterests[1];
  const changes = { school: '  New School ', grade: 11, gpa: 3.9, careerInterestId: career.id };

  const updated = await send('PUT', '/api/profile', { cookie: ashaCookie, body: changes });
  assert.equal(updated.status, 200);
  const { profile: saved } = (await send('GET', '/api/profile', { cookie: ashaCookie })).body;
  assert.deepEqual(saved, updated.body.profile);
  assert.deepEqual(
    [saved.school, saved.grade, saved.gpa, saved.careerInterest],
    ['New School', 11, 3.9, career.name],
  );

  const invalid = await send('PUT', '/api/profile', {
    cookie: ashaCookie, body: { school: '', grade: 8, gpa: 4.01, careerInterestId: null },
  });
  assert.equal(invalid.status, 400);
  assert.deepEqual(Object.keys(invalid.body.errors), ['school', 'grade', 'gpa', 'careerInterestId']);
  const unchanged = await send('GET', '/api/profile', { cookie: ashaCookie });
  assert.deepEqual(unchanged.body.profile, saved);
});

test("edit: a student cannot change another student's profile", async () => {
  const before = (await send('GET', '/api/profile', { cookie: ashaCookie })).body.profile;
  const { body } = await send('GET', '/api/career-interests', { cookie: benCookie });

  // Ben sends Asha's IDs in every place he can.
  const attack = await send('PUT', `/api/profile?userId=${ashaId}`, {
    cookie: benCookie,
    body: {
      school: 'Changed by Ben', grade: 9, gpa: 1, careerInterestId: body.careerInterests[0].id,
      userId: ashaId, user_id: ashaId, profileId: before.profileId,
    },
  });
  assert.equal(attack.status, 200);
  assert.equal(attack.body.profile.email, ben.email); // only his own profile changed
  assert.equal((await send('PUT', `/api/profile/${before.profileId}`, { cookie: benCookie, body: {} })).status, 404);

  const after = (await send('GET', '/api/profile', { cookie: ashaCookie })).body.profile;
  assert.deepEqual(after, before);
});

test('bad JSON gives 400, oversized body 413, unknown address 404', async () => {
  assert.equal((await send('POST', '/api/auth/login', { body: '{bad' })).status, 400);
  assert.equal((await send('POST', '/api/auth/login', { body: { email: 'x'.repeat(11000) } })).status, 413);
  assert.equal((await send('GET', '/api/nothing')).status, 404);
});

test('logout clears the cookie', async () => {
  const response = await send('POST', '/api/auth/logout', { cookie: ashaCookie });
  assert.equal(response.status, 204);
  assert.match(response.setCookie, /^token=;.*Expires=Thu, 01 Jan 1970/);
});

test('login is blocked after 20 failed attempts', async () => {
  const url = await startServer(); // its own server, so other tests are unaffected
  const attempt = () => send('POST', '/api/auth/login', { url, body: {} });
  for (let i = 0; i < 20; i += 1) assert.equal((await attempt()).status, 401);
  assert.equal((await attempt()).status, 429);
});
