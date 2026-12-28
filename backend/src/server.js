import { loadSettings } from './config/settings.js';
import { createPool } from './config/database.js';
import { createApp } from './app.js';

try {
  const settings = loadSettings();
  const pool = createPool(settings.database);
  await pool.query('SELECT 1'); // fail now, not on the first request

  // 127.0.0.1 means only this machine can connect. On AWS, Nginx forwards requests.
  const server = createApp(pool, settings).listen(settings.port, '127.0.0.1', (error) => {
    if (error) {
      console.error('Could not start:', error.message);
      process.exit(1);
    }
    console.log(`API running at http://127.0.0.1:${server.address().port}`);
  });
} catch (error) {
  console.error('Could not start:', error.message || error.code);
  process.exit(1);
}
