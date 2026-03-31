// ─────────────────────────────────────────────────────────
// Voice Command Parser  (helpers/commandParser.js)
// ─────────────────────────────────────────────────────────
// Takes a transcript string and converts it into a
// structured inventory command, then executes it against
// the database.
//
// Supported commands:
//   • "Add 50 steel pipes"
//   • "How many cement bags do we have?"
//   • "Show all materials" / "List inventory"
//   • "Remove / delete steel pipes"
//   • "Update steel pipes quantity to 100"
//   • "Show low stock" / "What's running low?"
//   • "Show summary" / "Give me a report"
// ─────────────────────────────────────────────────────────

const pool = require('../db');

// ─────────────────────────────────────────────────────────
// parseVoiceCommand(transcript)  →  { action, ... }
// ─────────────────────────────────────────────────────────
function parseVoiceCommand(text) {
  // Clean up common speech-to-text artifacts
  let t = text.toLowerCase().trim()
    .replace(/\b(um|uh|er|ah)\b/g, '') // Remove filler words
    .replace(/\s+/g, ' ') // Normalize whitespace
    .replace(/\b(\d+)\s*(th|st|nd|rd)\b/g, '$1') // Remove ordinal suffixes
    .replace(/\bfifty\b/g, '50')
    .replace(/\bhundred\b/g, '100')
    .replace(/\bthousand\b/g, '1000')
    .replace(/\bone\b/g, '1')
    .replace(/\btwo\b/g, '2')
    .replace(/\bthree\b/g, '3')
    .replace(/\bfour\b/g, '4')
    .replace(/\bfive\b/g, '5')
    .replace(/\bsix\b/g, '6')
    .replace(/\bseven\b/g, '7')
    .replace(/\beight\b/g, '8')
    .replace(/\bnine\b/g, '9')
    .replace(/\bten\b/g, '10')
    .replace(/\btwenty\b/g, '20')
    .replace(/\bthirty\b/g, '30')
    .replace(/\bforty\b/g, '40')
    .replace(/\bsixty\b/g, '60')
    .replace(/\bseventy\b/g, '70')
    .replace(/\beighty\b/g, '80')
    .replace(/\bninety\b/g, '90')
    .trim();

  // ── ADD ────────────────────────────────────────────────
  // Enhanced patterns for adding materials
  const addMatch = t.match(
    /(?:add|create|insert|stock|put in|bring in|order)\s+(?:some\s+)?(\d+)?\s*(.+?)(?:\s+(?:to\s+)?(?:category|in|into)\s+(.+))?$/
  );
  if (addMatch && /^(?:add|create|insert|stock|put in|bring in|order)/.test(t)) {
    return {
      action:   'add',
      quantity: parseInt(addMatch[1]) || 1, // Default to 1 if no quantity specified
      name:     addMatch[2].replace(/\s*(to inventory|to stock|please|now|units?|pieces?|items?)$/i, '').trim(),
      category: addMatch[3] || 'General',
    };
  }

  // ── CHECK / SEARCH ────────────────────────────────────
  // Enhanced patterns for searching materials
  const checkMatch = t.match(
    /(?:how many|how much|check|search|find|look up|lookup|look for|do we have|what.?s the|show me)\s+(.+?)(?:\s+(?:do we have|are there|in stock|left|remaining|available))?$/
  );
  if (checkMatch && /^(?:how|check|search|find|look|do we|what|show me)/.test(t)) {
    return {
      action: 'search',
      name:   checkMatch[1].replace(/\s*(do we have|are there|in stock|left|remaining|available|please)$/i, '').trim(),
    };
  }

  // ── LIST / SHOW ALL ───────────────────────────────────
  if (/(?:show|list|display|get|tell me)\s+(?:all\s+)?(?:materials|inventory|items|stock|everything|what we have)/.test(t)) {
    return { action: 'list' };
  }

  // ── LOW STOCK ─────────────────────────────────────────
  if (/(?:low stock|running low|below minimum|shortage|critical stock|what.?s low|need to reorder|almost out)/.test(t)) {
    return { action: 'low_stock' };
  }

  // ── SUMMARY / REPORT ─────────────────────────────────
  if (/(?:summary|report|overview|dashboard|statistics|stats|give me a|show me a)/.test(t)) {
    return { action: 'summary' };
  }

  // ── MICROPHONE TEST ──────────────────────────────────
  if (/(?:test|check)\s+(?:microphone|mic|audio|voice|sound)/.test(t)) {
    return { action: 'test_microphone' };
  }

  // ── UPDATE ────────────────────────────────────────────
  // Enhanced patterns for updating quantities
  const updateMatch = t.match(
    /(?:update|change|set|modify|adjust)\s+(.+?)\s+(?:quantity|qty|amount|to|count)\s+(?:to\s+)?(\d+)/
  );
  if (updateMatch) {
    return {
      action:   'update',
      name:     updateMatch[1].trim(),
      quantity: parseInt(updateMatch[2]),
    };
  }

  // Alternative update pattern: "set steel pipes to 100"
  const updateMatch2 = t.match(
    /(?:set|make)\s+(.+?)\s+(?:to|at)\s+(\d+)/
  );
  if (updateMatch2) {
    return {
      action:   'update',
      name:     updateMatch2[1].trim(),
      quantity: parseInt(updateMatch2[2]),
    };
  }

  // ── DELETE ────────────────────────────────────────────
  const deleteMatch = t.match(
    /(?:delete|remove|drop|discard|get rid of|take out)\s+(.+?)(?:\s+(?:from\s+)?(?:inventory|stock)|\s+please)?$/
  );
  if (deleteMatch) {
    return {
      action: 'delete',
      name:   deleteMatch[1].replace(/\s*(from inventory|from stock|please|now)$/i, '').trim(),
    };
  }

  // ── UNKNOWN ───────────────────────────────────────────
  return {
    action:  'unknown',
    message: `I didn't understand: "${text}". Try something like "Add 50 steel pipes", "How many cement bags do we have?", or "Show low stock".`,
  };
}

// ─────────────────────────────────────────────────────────
// executeCommand(parsed)  →  result object
// ─────────────────────────────────────────────────────────
async function executeCommand(cmd) {
  switch (cmd.action) {
    // ── ADD ──────────────────────────────────────────────
    case 'add': {
      const res = await pool.query(
        `INSERT INTO materials (name, category, quantity, min_stock)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [cmd.name, cmd.category, cmd.quantity, 10]
      );
      return {
        message: `✅ Added "${cmd.name}" with quantity ${cmd.quantity} to inventory.`,
        material: res.rows[0],
      };
    }

    // ── SEARCH ──────────────────────────────────────────
    case 'search': {
      const res = await pool.query(
        `SELECT * FROM materials WHERE LOWER(name) LIKE $1`,
        [`%${cmd.name.toLowerCase()}%`]
      );
      if (res.rows.length === 0) {
        return { message: `🔍 No materials found matching "${cmd.name}".`, materials: [] };
      }
      const items = res.rows.map(m => `${m.name}: ${m.quantity} units`).join(', ');
      return {
        message:   `🔍 Found ${res.rows.length} result(s): ${items}`,
        materials: res.rows,
      };
    }

    // ── LIST ────────────────────────────────────────────
    case 'list': {
      const res = await pool.query('SELECT * FROM materials ORDER BY name');
      return {
        message:   `📋 You have ${res.rows.length} material(s) in inventory.`,
        materials: res.rows,
      };
    }

    // ── LOW STOCK ───────────────────────────────────────
    case 'low_stock': {
      const res = await pool.query(
        'SELECT * FROM materials WHERE quantity <= min_stock ORDER BY quantity'
      );
      if (res.rows.length === 0) {
        return { message: '✅ No items are running low. Stock levels look good!', materials: [] };
      }
      const items = res.rows.map(m => `⚠ ${m.name}: ${m.quantity}/${m.min_stock}`).join(', ');
      return {
        message:   `🚨 ${res.rows.length} item(s) running low: ${items}`,
        materials: res.rows,
      };
    }

    // ── SUMMARY ─────────────────────────────────────────
    case 'summary': {
      const total   = await pool.query('SELECT COUNT(*) as count FROM materials');
      const low     = await pool.query('SELECT COUNT(*) as count FROM materials WHERE quantity <= min_stock');
      const sumQty  = await pool.query('SELECT COALESCE(SUM(quantity), 0) as total FROM materials');
      const cats    = await pool.query('SELECT COUNT(DISTINCT category) as count FROM materials');
      return {
        message: `📊 Inventory Summary: ${total.rows[0].count} materials, `
               + `${sumQty.rows[0].total} total units, `
               + `${cats.rows[0].count} categories, `
               + `${low.rows[0].count} low-stock alerts.`,
        stats: {
          totalMaterials:  parseInt(total.rows[0].count),
          totalQuantity:   parseInt(sumQty.rows[0].total),
          categories:      parseInt(cats.rows[0].count),
          lowStockAlerts:  parseInt(low.rows[0].count),
        },
      };
    }

    // ── UPDATE ──────────────────────────────────────────
    case 'update': {
      const res = await pool.query(
        `UPDATE materials SET quantity = $1, updated_at = NOW()
         WHERE LOWER(name) LIKE $2
         RETURNING *`,
        [cmd.quantity, `%${cmd.name.toLowerCase()}%`]
      );
      if (res.rows.length === 0) {
        return { message: `❌ No material found matching "${cmd.name}".` };
      }
      return {
        message:  `✏️ Updated "${res.rows[0].name}" quantity to ${cmd.quantity}.`,
        material: res.rows[0],
      };
    }

    // ── DELETE ───────────────────────────────────────────
    case 'delete': {
      const res = await pool.query(
        `DELETE FROM materials WHERE LOWER(name) LIKE $1 RETURNING *`,
        [`%${cmd.name.toLowerCase()}%`]
      );
      if (res.rows.length === 0) {
        return { message: `❌ No material found matching "${cmd.name}".` };
      }
      return {
        message:  `🗑️ Deleted "${res.rows[0].name}" from inventory.`,
        material: res.rows[0],
      };
    }

    // ── MICROPHONE TEST ──────────────────────────────────
    case 'test_microphone': {
      return {
        message: '🎤 Microphone test successful! Your voice is being recognized clearly.',
      };
    }

    default:
      return { message: cmd.message || 'Unknown command.' };
  }
}

module.exports = { parseVoiceCommand, executeCommand };
