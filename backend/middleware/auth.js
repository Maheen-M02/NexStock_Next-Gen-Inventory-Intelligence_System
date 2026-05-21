// ─────────────────────────────────────────────────────────
// Auth Middleware  (middleware/auth.js)
// ─────────────────────────────────────────────────────────
// authenticate  → verifies JWT, attaches req.user
// authorize     → checks role hierarchy
//
// Role hierarchy:  admin > manager > worker
// ─────────────────────────────────────────────────────────

const jwt = require('jsonwebtoken');

const ROLE_LEVELS = { worker: 1, manager: 2, admin: 3 };

// ── Verify JWT ───────────────────────────────────────────
const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = header.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
    return res.status(401).json({ error: msg });
  }
};

// ── Role check — minimum role required ──────────────────
// Usage: authorize('manager')  →  allows manager + admin
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });

  const userLevel    = ROLE_LEVELS[req.user.role] || 0;
  const requiredLevel = Math.min(...allowedRoles.map(r => ROLE_LEVELS[r] || 99));

  if (userLevel < requiredLevel) {
    return res.status(403).json({
      error: 'Insufficient permissions',
      required: allowedRoles,
      yourRole: req.user.role,
    });
  }
  next();
};

// ── Admin only shorthand ─────────────────────────────────
const adminOnly  = authorize('admin');
const managerUp  = authorize('manager');   // manager + admin
const workerUp   = authorize('worker');    // all roles

module.exports = { authenticate, authorize, adminOnly, managerUp, workerUp };
