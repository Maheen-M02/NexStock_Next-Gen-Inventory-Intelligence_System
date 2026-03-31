// ─────────────────────────────────────────────────────────
// AI Smart Inventory — Express Server  (server.js)
// ─────────────────────────────────────────────────────────
// This is the entry point of the backend.  It:
//   1. Loads environment variables from .env
//   2. Creates an Express app with JSON + CORS middleware
//   3. Mounts the /materials routes
//   4. Starts listening on the configured PORT
// ─────────────────────────────────────────────────────────

// 1️⃣  Load .env FIRST — before any other module reads process.env
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors    = require('cors');

// 2️⃣  Import route files and DB initializer
const materialsRoutes = require('./routes/materials');
const voiceRoutes     = require('./routes/voice');
const reportsRoutes   = require('./routes/reports');
const usersRoutes     = require('./routes/users');
const securityRoutes  = require('./routes/security');
const initDB          = require('./db/init');

// 3️⃣  Create the Express app
const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ───────────────────────────────────────────
// cors()  → allows the React frontend (on a different port) to call this API
// express.json() → parses incoming JSON request bodies
app.use(cors());
app.use(express.json());

// ── Health-check route ──────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    message: '🚀 AI Smart Inventory API is running',
    version: '1.0.0',
    endpoints: {
      materials: '/materials',
      voice:    '/voice',
      reports:  '/reports',
      users:    '/users',
      security: '/security',
    },
  });
});

// ── Mount routes ────────────────────────────────────────
app.use('/materials', materialsRoutes);
app.use('/voice',     voiceRoutes);
app.use('/reports',   reportsRoutes);
app.use('/users',     usersRoutes);
app.use('/security',  securityRoutes);

// ── Global error handler (catches unhandled route errors) ─
app.use((err, req, res, next) => {
  console.error('💥 Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

// ── Start server ────────────────────────────────────────
app.listen(PORT, async () => {
  console.log(`\n🚀  Server running on http://localhost:${PORT}`);
  console.log(`📦  Materials API  →  http://localhost:${PORT}/materials`);
  console.log(`🎤  Voice API      →  http://localhost:${PORT}/voice`);
  console.log(`📊  Reports API    →  http://localhost:${PORT}/reports`);
  console.log(`👥  Users API      →  http://localhost:${PORT}/users`);
  console.log(`🛡️  Security API   →  http://localhost:${PORT}/security\n`);

  // Create tables if they don't exist yet
  await initDB();
});
