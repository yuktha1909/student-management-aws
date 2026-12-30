import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { loadSettings } from '../src/config/settings.js';
import { createPool } from '../src/config/database.js';
import { createApp } from '../src/app.js';
import { createLambdaHandler } from '../src/lambdaHandler.js';

const settings = { ...loadSettings(), cookieSecure: true };
// The same pool limits as lambda.js.
const pool = createPool({ ...settings.database, max: 1, maxUses: 1 });
const student = {
  fullName: 'Lambda Student',
  email: `lambda-${Date.now()}@api-test.invalid`,
  password: 'password-123',
};
const font = Buffer.from([0x77, 0x4f, 0x46, 0x32, 0x00, 0xff, 0xfe, 0x80]); // not valid text
let publicFolder;
let handler;

// Builds the event that a Lambda function URL sends (payload format 2.0).
async function send(method, rawPath, options = {}) {
  const { body, cookies, origin = settings.appOrigin, ip = '203.0.113.1', headers = {}, to = handler } = options;
  const event = {
    version: '2.0',
    rawPath,
    rawQueryString: '',
    headers: { host: 'example.lambda-url.on.aws', 'x-forwarded-for': ip, ...headers },
    requestContext: { http: { method, path: rawPath, sourceIp: ip } },
    isBase64Encoded: false,
  };
  if (origin) event.headers.origin = origin;
  if (cookies) event.cookies = cookies;
  if (body !== undefined) {
    event.headers['content-type'] = 'application/json';
    event.body = Buffer.from(typeof body === 'string' ? body : JSON.stringify(body)).toString('base64');
    event.isBase64Encoded = true;
  }
  const response = await to(event, {});
  const bytes = Buffer.from(response.body, response.isBase64Encoded ? 'base64' : 'utf8');
  return { ...response, bytes, text: bytes.toString() };
}

before(async () => {
  publicFolder = await mkdtemp(path.join(tmpdir(), 'student-site-'));
  await mkdir(path.join(publicFolder, 'assets'));
  await writeFile(path.join(publicFolder, 'index.html'), '<div id="root"></div>');
  await writeFile(path.join(publicFolder, 'assets', 'font-abc123.woff2'), font);
  handler = createLambdaHandler(createApp(pool, settings), publicFolder);
});

// Removes only what this file created.
after(async () => {
  await pool.query(
    'DELETE FROM student_profiles WHERE user_id IN (SELECT user_id FROM users WHERE email = $1)',
    [student.email],
  );
  await pool.query('DELETE FROM users WHERE email = $1', [student.email]);
  await pool.end();
  await rm(publicFolder, { recursive: true });
});

test('lambda: register, log in, create, edit and view a profile, then log out', async () => {
  assert.equal((await send('POST', '/api/auth/register', { body: student })).statusCode, 201);

  const login = await send('POST', '/api/auth/login', { body: student });
  assert.equal(login.statusCode, 200);
  assert.equal(login.cookies.length, 1);
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/api']) {
    assert.ok(login.cookies[0].includes(flag), flag);
  }
  const cookies = ['other=1', login.cookies[0].split(';')[0]];

  const list = JSON.parse((await send('GET', '/api/career-interests', { cookies })).text);
  const details = { school: 'Écolé High', grade: 10, gpa: 3.75, careerInterestId: list.careerInterests[0].id };
  assert.equal((await send('POST', '/api/profile', { cookies, body: details })).statusCode, 201);
  assert.equal((await send('PUT', '/api/profile', { cookies, body: { ...details, grade: 11 } })).statusCode, 200);

  const viewed = await send('GET', '/api/profile', { cookies });
  assert.equal(viewed.headers['cache-control'], 'no-store');
  const { profile } = JSON.parse(viewed.text);
  assert.deepEqual([profile.school, profile.grade, profile.gpa], ['Écolé High', 11, 3.75]);

  const logout = await send('POST', '/api/auth/logout', { cookies });
  assert.equal(logout.statusCode, 204);
  assert.match(logout.cookies[0], /^token=;/);
});

test('lambda: login and CSRF checks still apply', async () => {
  assert.equal((await send('GET', '/api/profile')).statusCode, 401);
  for (const origin of ['https://evil.example', null]) {
    assert.equal((await send('POST', '/api/auth/login', { origin, body: student })).statusCode, 403);
  }
  assert.equal((await send('POST', '/api/auth/login', { body: '{bad' })).statusCode, 400);
  assert.equal((await send('POST', '/api/auth/login', { body: { email: 'x'.repeat(11000) } })).statusCode, 413);
  const unknown = await send('GET', '/api/nothing');
  assert.equal(unknown.statusCode, 404);
  assert.ok(JSON.parse(unknown.text).message); // JSON, not the React page
});

test('lambda: the attempt limit uses the real IP address, not a faked header', async () => {
  const to = createLambdaHandler(createApp(pool, settings), publicFolder);
  const attempt = (ip, fake) => send('POST', '/api/auth/login', {
    to, ip, body: {}, headers: { 'x-forwarded-for': fake },
  });
  for (let i = 0; i < 20; i += 1) {
    assert.equal((await attempt('203.0.113.9', `10.0.0.${i}`)).statusCode, 401);
  }
  assert.equal((await attempt('203.0.113.9', '10.0.0.99')).statusCode, 429);
  assert.equal((await attempt('203.0.113.10', '10.0.0.99')).statusCode, 401); // someone else
});

test('lambda: serves React pages, including after a refresh', async () => {
  for (const address of ['/', '/login', '/profile/edit']) {
    const page = await send('GET', address, { origin: null });
    assert.equal(page.statusCode, 200);
    assert.match(page.headers['content-type'], /text\/html/);
    assert.equal(page.headers['cache-control'], 'no-cache');
    assert.match(page.text, /id="root"/);
  }
});

test('lambda: files arrive undamaged, and missing files give 404', async () => {
  const file = await send('GET', '/assets/font-abc123.woff2');
  assert.equal(file.statusCode, 200);
  assert.deepEqual(file.bytes, font);
  assert.match(file.headers['cache-control'], /immutable/);

  for (const address of ['/assets/missing.js', '/missing.png', '/.env', '/../package.json', '/%2e%2e/package.json']) {
    const missing = await send('GET', address);
    assert.ok([400, 403, 404].includes(missing.statusCode), `${address} gave ${missing.statusCode}`);
  }
});
