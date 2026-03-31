// Quick diagnostic — run with:  node test-db.js
require('dotenv').config();
const { Pool } = require('pg');

console.log('🔍 Testing database connection...\n');
console.log('  Host:    ', process.env.DB_HOST);
console.log('  Port:    ', process.env.DB_PORT);
console.log('  User:    ', process.env.DB_USER);
console.log('  Database:', process.env.DB_NAME);
console.log('  Password:', process.env.DB_PASSWORD ? '***set***' : '⚠ MISSING');
console.log('');

const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     process.env.DB_PORT,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl:      { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000,  // 10 second timeout
});

(async () => {
  try {
    // Test 1: Basic connection
    const timeResult = await pool.query('SELECT NOW() AS current_time');
    console.log('✅ Step 1 — Connected to RDS! Server time:', timeResult.rows[0].current_time);

    // Test 2: Check if materials table exists
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'materials'
      );
    `);
    const tableExists = tableCheck.rows[0].exists;
    console.log('✅ Step 2 — Materials table exists:', tableExists);

    if (!tableExists) {
      console.log('\n⚠ Creating tables now...');
      await pool.query(`
        CREATE TABLE IF NOT EXISTS materials (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          category VARCHAR(100),
          quantity INTEGER NOT NULL DEFAULT 0,
          unit VARCHAR(50) NOT NULL DEFAULT 'pcs',
          min_stock INTEGER NOT NULL DEFAULT 10,
          created_at TIMESTAMP DEFAULT NOW(),
          updated_at TIMESTAMP DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS usage_logs (
          id SERIAL PRIMARY KEY,
          material_id INTEGER NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
          action VARCHAR(50) NOT NULL,
          quantity_change INTEGER NOT NULL DEFAULT 0,
          performed_by VARCHAR(100),
          note TEXT,
          created_at TIMESTAMP DEFAULT NOW()
        );
      `);
      console.log('✅ Tables created successfully!');
    }

    // Test 3: Try querying materials
    const materials = await pool.query('SELECT * FROM materials');
    console.log('✅ Step 3 — Materials count:', materials.rows.length);

    console.log('\n🎉 Everything is working! Restart your backend: npm run dev');
  } catch (err) {
    console.error('\n❌ ERROR:', err.message);
    console.error('\n📋 Full error:', err);
    
    if (err.message.includes('timeout') || err.message.includes('ECONNREFUSED')) {
      console.log('\n💡 FIX: Check your RDS Security Group in AWS Console.');
      console.log('   → Go to: RDS → Your DB → Security Group → Inbound Rules');
      console.log('   → Add rule: PostgreSQL (5432) from 0.0.0.0/0 (or your IP)');
    } else if (err.message.includes('password authentication')) {
      console.log('\n💡 FIX: Your DB_PASSWORD in .env is incorrect.');
    } else if (err.message.includes('does not exist')) {
      console.log('\n💡 FIX: Database "inventory_db" does not exist on your RDS.');
      console.log('   → Connect with DB_NAME=postgres first and run: CREATE DATABASE inventory_db;');
    }
  } finally {
    await pool.end();
    process.exit();
  }
})();
