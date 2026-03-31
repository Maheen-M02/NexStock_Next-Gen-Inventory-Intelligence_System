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
  host:     process.env.DB_HOST,      // RDS endpoint
  port:     process.env.DB_PORT,      // 5432
  user:     process.env.DB_USER,      // postgres (default)
  password: process.env.DB_PASSWORD,  // master password you set
  database: process.env.DB_NAME,      // inventory_db
  ssl: {
    rejectUnauthorized: false,        // required for AWS RDS
  },
  max: 10,                            // max pool connections
  idleTimeoutMillis: 30000,           // close idle connections after 30s
  connectionTimeoutMillis: 10000,     // fail if can't connect in 10s
});

// ⚠ CRITICAL: Handle pool-level errors so they don't crash the process
pool.on('error', (err) => {
  console.error('⚠ Unexpected pool error (connection will be retried):', err.message);
});

// Quick connection test (runs once at startup)
pool.query('SELECT NOW()')
  .then(() => console.log('✅ Connected to PostgreSQL (AWS RDS)'))
  .catch((err) => console.error('❌ Database connection failed:', err.message));

module.exports = pool;
