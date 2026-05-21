// ─────────────────────────────────────────────────────────
// Database Connection Pool  (db/index.js)
// ─────────────────────────────────────────────────────────
// We use the 'pg' library's Pool to manage connections to
// our AWS RDS PostgreSQL instance.  A Pool keeps a few
// connections open and reuses them — much faster than
// opening a new connection on every request.
// ─────────────────────────────────────────────────────────

const { Pool } = require('pg');

const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     parseInt(process.env.DB_PORT) || 5432,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: {
    rejectUnauthorized: false,
  },
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
  query_timeout: 15000,
});

// ⚠ CRITICAL: Handle pool-level errors so they don't crash the process
pool.on('error', (err) => {
  console.error('⚠ Unexpected pool error (connection will be retried):', err.message);
});

// Quick connection test (runs once at startup)
pool.query('SELECT NOW()')
  .then(() => console.log('✅ Connected to PostgreSQL (AWS RDS)'))
  .catch((err) => console.error('❌ Database connection failed:', err.message));

// Export a helper to check DB health
pool.isConnected = async () => {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
};

module.exports = pool;
