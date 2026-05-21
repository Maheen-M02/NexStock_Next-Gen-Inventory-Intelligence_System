// ─────────────────────────────────────────────────────────
// Auth Routes  (routes/auth.js)
// ─────────────────────────────────────────────────────────
// POST /auth/register  — create account (admin only in prod)
// POST /auth/login     — returns JWT
// GET  /auth/me        — returns current user from token
// GET  /auth/users     — list all users (admin only)
// PUT  /auth/users/:id — update role / status (admin only)
// DELETE /auth/users/:id — delete user (admin only)
// ─────────────────────────────────────────────────────────

const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const pool     = require('../db');
const { authenticate, adminOnly, managerUp } = require('../middleware/auth');

const router = express.Router();

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

const safeUser = (u) => ({
  id: u.id, name: u.name, email: u.email,
  role: u.role, is_active: u.is_active,
  last_login: u.last_login, created_at: u.created_at,
});

// ── POST /auth/register ──────────────────────────────────
router.post('/register', authenticate, adminOnly, async (req, res) => {
  try {
    const { name, email, password, role = 'worker' } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ error: 'name, email and password are required' });

    if (!['admin', 'manager', 'worker'].includes(role))
      return res.status(400).json({ error: 'Invalid role' });

    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' });

    const exists = await pool.query('SELECT id FROM auth_users WHERE email = $1', [email]);
    if (exists.rows.length > 0)
      return res.status(409).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO auth_users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, email.toLowerCase(), hash, role]
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: safeUser(result.rows[0]),
    });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ error: 'Registration failed', details: err.message });
  }
});

// ── POST /auth/login ─────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' });

    const result = await pool.query(
      'SELECT * FROM auth_users WHERE email = $1 AND is_active = true',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0)
      return res.status(401).json({ error: 'Invalid credentials' });

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid)
      return res.status(401).json({ error: 'Invalid credentials' });

    // Update last_login
    await pool.query('UPDATE auth_users SET last_login = NOW() WHERE id = $1', [user.id]);

    const token = signToken(user);

    res.json({
      success: true,
      token,
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
      user: safeUser(user),
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

// ── GET /auth/me ─────────────────────────────────────────
router.get('/me', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM auth_users WHERE id = $1', [req.user.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'User not found' });

    res.json({ success: true, data: safeUser(result.rows[0]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /auth/users ──────────────────────────────────────
router.get('/users', authenticate, managerUp, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM auth_users ORDER BY created_at DESC'
    );
    res.json({ success: true, data: result.rows.map(safeUser) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /auth/users/:id ──────────────────────────────────
router.put('/users/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { role, is_active, name } = req.body;

    if (role && !['admin', 'manager', 'worker'].includes(role))
      return res.status(400).json({ error: 'Invalid role' });

    const result = await pool.query(
      `UPDATE auth_users
       SET role      = COALESCE($1, role),
           is_active = COALESCE($2, is_active),
           name      = COALESCE($3, name),
           updated_at = NOW()
       WHERE id = $4 RETURNING *`,
      [role, is_active, name, id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: 'User not found' });

    res.json({ success: true, data: safeUser(result.rows[0]) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /auth/users/:id ───────────────────────────────
router.delete('/users/:id', authenticate, adminOnly, async (req, res) => {
  try {
    if (parseInt(req.params.id) === req.user.id)
      return res.status(400).json({ error: 'Cannot delete your own account' });

    const result = await pool.query(
      'DELETE FROM auth_users WHERE id = $1 RETURNING id, name, email', [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'User not found' });

    res.json({ success: true, message: 'User deleted', data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
