// ─────────────────────────────────────────────────────────
// Initialize Database Tables  (db/init.js)
// ─────────────────────────────────────────────────────────
// Runs the CREATE TABLE statements on startup so you don't
// have to manually run SQL in pgAdmin or psql.
// ─────────────────────────────────────────────────────────

const pool = require('./index');

const initDB = async () => {
  try {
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

    await pool.query(`
      CREATE TABLE IF NOT EXISTS usage_logs (
        id              SERIAL PRIMARY KEY,
        material_id     INTEGER NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
        action          VARCHAR(50)  NOT NULL,
        quantity_change  INTEGER     NOT NULL DEFAULT 0,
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
