// Starting point on Render, an ordinary web host. On a local computer, server.js is used instead.
import { fileURLToPath } from 'node:url';
import { loadSettings } from './config/settings.js';
import { createPool } from './config/database.js';
import { createApp } from './app.js';
import { createRenderSite } from './site.js';

try {
  // Render provides the site's public address by itself.
  process.env.APP_ORIGIN ||= process.env.RENDER_EXTERNAL_URL ?? '';
  const settings = loadSettings();

  const pool = createPool({
    ...settings.database,
    ssl: true, // always encrypt, and check the database's certificate
    connectionTimeoutMillis: 10000, // a sleeping Neon database needs time to wake up
  });
  // The site is always HTTPS here, so the cookie is always Secure.
  const api = createApp(pool, { ...settings, cookieSecure: true });
  const publicFolder = fileURLToPath(new URL('../../frontend/dist', import.meta.url));

  // 0.0.0.0 lets Render's own network reach the app.
  createRenderSite(api, publicFolder).listen(settings.port, '0.0.0.0', (error) => {
    if (error) {
      console.error('Could not start:', error.message);
      process.exit(1);
    }
    console.log(`Site running on port ${settings.port}`);
  });
} catch (error) {
  console.error('Could not start:', error.message || error.code);
  process.exit(1);
}
