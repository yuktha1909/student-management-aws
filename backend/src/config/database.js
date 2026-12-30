import pg from 'pg';

// A pool keeps several connections open and reuses them,
// which is faster than connecting again for every request.
export function createPool(databaseSettings) {
  const pool = new pg.Pool({
    max: 10,
    connectionTimeoutMillis: 5000,
    ...databaseSettings, // listed last, so lambda.js can replace the values above
  });

  // Without this, losing an idle connection would crash the whole server.
  pool.on('error', (error) => {
    console.error('Idle database connection failed:', error.message);
  });

  return pool;
}
