// Creates the "inventory_db" database on your RDS instance.
// Run once:  node create-db.js
require('dotenv').config();
const { Client } = require('pg');

(async () => {
  // Connect to the default 'postgres' database first
  const client = new Client({
    host:     process.env.DB_HOST,
    port:     process.env.DB_PORT,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres',               // default DB that always exists
    ssl:      { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log('✅ Connected to RDS (postgres database)');

    // Check if inventory_db already exists
    const check = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = 'inventory_db'"
    );

    if (check.rows.length === 0) {
      await client.query('CREATE DATABASE inventory_db');
      console.log('✅ Database "inventory_db" created successfully!');
    } else {
      console.log('ℹ️  Database "inventory_db" already exists');
    }

    console.log('\n🎉 Now restart your backend:  npm run dev');
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await client.end();
    process.exit();
  }
})();
