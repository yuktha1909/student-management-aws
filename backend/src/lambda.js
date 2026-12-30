// Starting point on AWS Lambda. On a local computer, server.js is used instead.
import { fileURLToPath } from 'node:url';
import { loadSettings } from './config/settings.js';
import { createPool } from './config/database.js';
import { createApp } from './app.js';
import { createLambdaHandler } from './lambdaHandler.js';

const settings = loadSettings();

const pool = createPool({
  ...settings.database,
  ssl: true, // always encrypt, and check the database's certificate
  max: 1, // one copy of a Lambda function handles one request at a time
  // Lambda pauses between requests, and a paused connection can break.
  // Opening a new one each time avoids that. Neon's pooler makes this cheap.
  maxUses: 1,
  connectionTimeoutMillis: 10000, // a sleeping Neon database needs time to wake up
});

// The site is always HTTPS here, so the cookie is always Secure.
const api = createApp(pool, { ...settings, cookieSecure: true });

// scripts/build-lambda.ps1 puts the React build in this folder.
const publicFolder = fileURLToPath(new URL('../public', import.meta.url));

export const handler = createLambdaHandler(api, publicFolder);
