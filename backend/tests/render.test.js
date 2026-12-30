import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { loadSettings } from '../src/config/settings.js';
import { createPool } from '../src/config/database.js';
import { createApp } from '../src/app.js';
import { createRenderSite } from '../src/site.js';

const settings = { ...loadSettings(), cookieSecure: true };
const pool = createPool(settings.database);
let publicFolder;
let server;

const login = (headers) => fetch(`http://127.0.0.1:${server.address().port}/api/auth/login`, {
  method: 'POST',
  headers: { Origin: settings.appOrigin, 'Content-Type': 'application/json', ...headers },
  body: '{}',
});

before(async () => {
  publicFolder = await mkdtemp(path.join(tmpdir(), 'student-render-'));
  await writeFile(path.join(publicFolder, 'index.html'), '<div id="root"></div>');
  server = createRenderSite(createApp(pool, settings), publicFolder).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
});

after(async () => {
  server.close();
  await pool.end();
  await rm(publicFolder, { recursive: true });
});

test('render: serves React pages and protects the API', async () => {
  const address = `http://127.0.0.1:${server.address().port}`;
  const page = await fetch(`${address}/profile/edit`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /id="root"/);
  assert.equal((await fetch(`${address}/api/profile`)).status, 401);
  assert.equal((await login({ Origin: 'https://evil.example' })).status, 403);
});

test('render: the attempt limit counts each visitor and ignores fake addresses', async () => {
  for (let i = 0; i < 20; i += 1) {
    const headers = { 'CF-Connecting-IP': '203.0.113.20', 'X-Forwarded-For': `10.0.0.${i}` };
    assert.equal((await login(headers)).status, 401);
  }
  assert.equal((await login({ 'CF-Connecting-IP': '203.0.113.20', 'X-Forwarded-For': '10.9.9.9' })).status, 429);
  assert.equal((await login({ 'CF-Connecting-IP': '203.0.113.21' })).status, 401); // someone else
});
