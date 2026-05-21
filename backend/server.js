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
const authRoutes      = require('./routes/auth');
const materialsRoutes = require('./routes/materials');
const voiceRoutes     = require('./routes/voice');
const reportsRoutes   = require('./routes/reports');
const usersRoutes     = require('./routes/users');
const securityRoutes  = require('./routes/security');
const initDB          = require('./db/init');
const { authenticate, adminOnly, managerUp, workerUp } = require('./middleware/auth');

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
    message: '🚀 NexStock API is running',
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

app.get('/health', async (req, res) => {
  const dbOk = await require('./db').isConnected();
  res.status(dbOk ? 200 : 503).json({
    status: dbOk ? 'healthy' : 'degraded',
    database: dbOk ? 'connected' : 'unreachable — check AWS RDS instance is running and security group allows port 5432',
    server: 'running',
  });
});

// ── Mount routes ────────────────────────────────────────
app.use('/auth',      authRoutes);                          // public: login/register
app.use('/materials', authenticate, materialsRoutes);       // all authenticated users
app.use('/voice',     authenticate, voiceRoutes);           // all authenticated users
app.use('/reports',   authenticate, managerUp, reportsRoutes);  // manager + admin
app.use('/users',     authenticate, adminOnly, usersRoutes);    // admin only
app.use('/security',  authenticate, managerUp, securityRoutes); // manager + admin

// ── Global error handler (catches unhandled route errors) ─
app.use((err, req, res, next) => {
  console.error('💥 Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

// ── Start server ────────────────────────────────────────
app.listen(PORT, async () => {
  console.log(`\n🚀  Server running on http://localhost:${PORT}`);
  console.log(`🔐  Auth API       →  http://localhost:${PORT}/auth`);
  console.log(`📦  Materials API  →  http://localhost:${PORT}/materials`);
  console.log(`🎤  Voice API      →  http://localhost:${PORT}/voice`);
  console.log(`📊  Reports API    →  http://localhost:${PORT}/reports`);
  console.log(`👥  Users API      →  http://localhost:${PORT}/users`);
  console.log(`🛡️  Security API   →  http://localhost:${PORT}/security\n`);

  // Create tables if they don't exist yet
  await initDB();
});
