// ─────────────────────────────────────────────────────────
// Initialize Database Tables  (db/init.js)
// ─────────────────────────────────────────────────────────

const pool   = require('./index');
const bcrypt = require('bcryptjs');

const initDB = async () => {
  try {
    // ── auth_users ──────────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS auth_users (
        id            SERIAL PRIMARY KEY,
        name          VARCHAR(255) NOT NULL,
        email         VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role          VARCHAR(50)  NOT NULL DEFAULT 'worker'
                      CHECK (role IN ('admin', 'manager', 'worker')),
        is_active     BOOLEAN      NOT NULL DEFAULT true,
        last_login    TIMESTAMP,
        created_at    TIMESTAMP    DEFAULT NOW(),
        updated_at    TIMESTAMP    DEFAULT NOW()
      );
    `);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_auth_users_email ON auth_users(email)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_auth_users_role  ON auth_users(role)`);

    // Seed a default admin if none exists
    const existing = await pool.query(`SELECT id FROM auth_users WHERE role = 'admin' LIMIT 1`);
    if (existing.rows.length === 0) {
      const hash = await bcrypt.hash('admin123', 12);
      await pool.query(
        `INSERT INTO auth_users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)`,
        ['System Admin', 'admin@nexstock.com', hash, 'admin']
      );
      console.log('🔑  Default admin created  →  admin@nexstock.com / admin123');
    }

    // ── materials ───────────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS materials (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(255) NOT NULL,
        category    VARCHAR(100),
        quantity    INTEGER      NOT NULL DEFAULT 0,
        unit        VARCHAR(50)  NOT NULL DEFAULT 'pcs',
        min_stock   INTEGER      NOT NULL DEFAULT 10,
        created_at  TIMESTAMP    DEFAULT NOW(),
        updated_at  TIMESTAMP    DEFAULT NOW()
      );
    `);

    // ── usage_logs ──────────────────────────────────────
    await pool.query(`
      CREATE TABLE IF NOT EXISTS usage_logs (
        id              SERIAL PRIMARY KEY,
        material_id     INTEGER NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
        action          VARCHAR(50)  NOT NULL,
        quantity_change INTEGER      NOT NULL DEFAULT 0,
        performed_by    VARCHAR(100),
        note            TEXT,
        created_at      TIMESTAMP DEFAULT NOW()
      );
    `);

    await pool.query(`CREATE INDEX IF NOT EXISTS idx_materials_category  ON materials(category)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_usage_logs_material ON usage_logs(material_id)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_usage_logs_action   ON usage_logs(action)`);

    console.log('✅ Database tables initialized successfully');
  } catch (err) {
    console.error('❌ Failed to initialize database tables:', err.message);
  }
};

module.exports = initDB;
