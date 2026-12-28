import pg from 'pg';

// A pool keeps several connections open and reuses them,
// which is faster than connecting again for every request.
export function createPool(databaseSettings) {
  const pool = new pg.Pool({
    ...databaseSettings,
    max: 10,
    connectionTimeoutMillis: 5000,
  });

  // Without this, losing an idle connection would crash the whole server.
  pool.on('error', (error) => {
    console.error('Idle database connection failed:', error.message);
  });

  return pool;
}
