// ─────────────────────────────────────────────────────────
// Materials Routes  (routes/materials.js)
// ─────────────────────────────────────────────────────────
// Each route talks to PostgreSQL through the pool from db/index.js.
// Express Router keeps routes modular — server.js stays clean.
// ─────────────────────────────────────────────────────────

const express = require('express');
const router  = express.Router();
const pool    = require('../db');

// ────────────── GET /materials ──────────────
// Returns every material, newest first.
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM materials ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GET /materials error:', err);
    res.status(500).json({ error: 'Failed to fetch materials', details: err.message });
  }
});

// ────────────── GET /materials/:id ──────────
// Returns a single material by ID.
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM materials WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Material not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('GET /materials/:id error:', err.message);
    res.status(500).json({ error: 'Failed to fetch material' });
  }
});

// ────────────── POST /materials ─────────────
// Creates a new material.
// Body: { name, category, quantity, unit, min_stock }
router.post('/', async (req, res) => {
  try {
    console.log('POST /materials — body received:', JSON.stringify(req.body));
    const { name, category, quantity, unit, min_stock } = req.body || {};

    // Basic validation
    if (!name) {
      return res.status(400).json({ error: 'Material name is required' });
    }

    const result = await pool.query(
      `INSERT INTO materials (name, category, quantity, unit, min_stock)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, category || null, quantity || 0, unit || 'pcs', min_stock || 10]
    );

    // Log the addition
    await pool.query(
      `INSERT INTO usage_logs (material_id, action, quantity_change, note)
       VALUES ($1, 'added', $2, 'Initial stock entry')`,
      [result.rows[0].id, quantity || 0]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /materials error:', err.message);
    res.status(500).json({ error: 'Failed to add material' });
  }
});

// ────────────── PUT /materials/:id ──────────
// Updates quantity (and optionally other fields).
// Body: { name?, category?, quantity?, unit?, min_stock? }
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, quantity, unit, min_stock } = req.body;

    // Fetch current material to calculate quantity change
    const current = await pool.query('SELECT * FROM materials WHERE id = $1', [id]);
    if (current.rows.length === 0) {
      return res.status(404).json({ error: 'Material not found' });
    }

    const old = current.rows[0];
    const result = await pool.query(
      `UPDATE materials
       SET name       = $1,
           category   = $2,
           quantity   = $3,
           unit       = $4,
           min_stock  = $5,
           updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [
        name      ?? old.name,
        category  ?? old.category,
        quantity  ?? old.quantity,
        unit      ?? old.unit,
        min_stock ?? old.min_stock,
        id,
      ]
    );

    // Log the update
    const qtyChange = (quantity ?? old.quantity) - old.quantity;
    await pool.query(
      `INSERT INTO usage_logs (material_id, action, quantity_change, note)
       VALUES ($1, 'updated', $2, $3)`,
      [id, qtyChange, `Quantity changed from ${old.quantity} to ${quantity ?? old.quantity}`]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('PUT /materials/:id error:', err.message);
    res.status(500).json({ error: 'Failed to update material' });
  }
});

// ────────────── DELETE /materials/:id ───────
// Removes a material (usage_logs cascade-deleted).
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM materials WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Material not found' });
    }
    res.json({ message: 'Material deleted', material: result.rows[0] });
  } catch (err) {
    console.error('DELETE /materials/:id error:', err.message);
    res.status(500).json({ error: 'Failed to delete material' });
  }
});

module.exports = router;
