// ─────────────────────────────────────────────────────────
// Security & Audit API Routes  (routes/security.js)
// ─────────────────────────────────────────────────────────
// Security monitoring, audit logs, and compliance tracking
// ─────────────────────────────────────────────────────────

const express = require('express');
const router = express.Router();
const { addBlock, validateChain, getChain, getStats } = require('../helpers/blockchain');

// Mock audit logs (in a real app, this would be in the database)
let auditLogs = [];

// Generate mock audit data
function generateMockAuditLogs(count = 50) {
  const actions = [
    'User Login', 'User Logout', 'Material Added', 'Material Updated', 
    'Material Deleted', 'Report Generated', 'Configuration Changed',
    'Permission Modified', 'Failed Login Attempt', 'Password Changed'
  ];
  
  const users = ['john.admin', 'sarah.manager', 'mike.operator', 'system'];
  const ips = ['192.168.1.100', '192.168.1.101', '10.0.0.50', '172.16.0.10'];
  
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
    action: actions[Math.floor(Math.random() * actions.length)],
    user: users[Math.floor(Math.random() * users.length)],
    ip: ips[Math.floor(Math.random() * ips.length)],
    resource: `inventory_item_${Math.floor(Math.random() * 100)}`,
    status: Math.random() > 0.1 ? 'success' : 'failed',
    risk: Math.random() > 0.8 ? 'high' : Math.random() > 0.6 ? 'medium' : 'low',
    details: 'System generated audit entry',
  }));
}

// Initialize with mock data
auditLogs = generateMockAuditLogs();

// ── GET /security/metrics ──────────────────────────────────
// Get security overview metrics
router.get('/metrics', (req, res) => {
  try {
    const { timeframe = '24h' } = req.query;
    
    // Calculate timeframe in milliseconds
    const timeframes = {
      '1h': 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000,
    };
    
    const timeLimit = Date.now() - (timeframes[timeframe] || timeframes['24h']);
    const recentLogs = auditLogs.filter(log => new Date(log.timestamp).getTime() > timeLimit);
    
    const metrics = {
      totalEvents: recentLogs.length,
      securityAlerts: recentLogs.filter(log => log.risk === 'high').length,
      failedLogins: recentLogs.filter(log => log.action === 'Failed Login Attempt').length,
      activeUsers: [...new Set(recentLogs.map(log => log.user))].length,
      lastSecurityScan: new Date().toISOString(),
      complianceScore: Math.floor(Math.random() * 20) + 80, // 80-100%
      riskDistribution: {
        high: recentLogs.filter(log => log.risk === 'high').length,
        medium: recentLogs.filter(log => log.risk === 'medium').length,
        low: recentLogs.filter(log => log.risk === 'low').length,
      }
    };

    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    console.error('Security metrics error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch security metrics',
      details: error.message 
    });
  }
});

// ── GET /security/audit-logs ───────────────────────────────
// Get audit logs with filtering
router.get('/audit-logs', (req, res) => {
  try {
    const { 
      timeframe = '24h', 
      eventType = 'all', 
      riskLevel = 'all',
      user = 'all',
      limit = 50,
      offset = 0 
    } = req.query;

    let filteredLogs = [...auditLogs];

    // Filter by timeframe
    if (timeframe !== 'all') {
      const timeframes = {
        '1h': 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000,
      };
      const timeLimit = Date.now() - (timeframes[timeframe] || timeframes['24h']);
      filteredLogs = filteredLogs.filter(log => new Date(log.timestamp).getTime() > timeLimit);
    }

    // Filter by event type
    if (eventType !== 'all') {
      const eventFilters = {
        'auth': ['User Login', 'User Logout', 'Failed Login Attempt', 'Password Changed'],
        'data': ['Material Added', 'Material Updated', 'Material Deleted'],
        'config': ['Configuration Changed', 'Permission Modified'],
      };
      if (eventFilters[eventType]) {
        filteredLogs = filteredLogs.filter(log => eventFilters[eventType].includes(log.action));
      }
    }

    // Filter by risk level
    if (riskLevel !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.risk === riskLevel);
    }

    // Filter by user
    if (user !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.user === user);
    }

    // Sort by timestamp (newest first)
    filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Apply pagination
    const paginatedLogs = filteredLogs.slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    res.json({
      success: true,
      data: {
        logs: paginatedLogs,
        total: filteredLogs.length,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    console.error('Audit logs error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch audit logs',
      details: error.message 
    });
  }
});

// ── GET /security/alerts ───────────────────────────────────
// Get active security alerts
router.get('/alerts', (req, res) => {
  try {
    // Generate mock security alerts
    const alerts = [
      {
        id: 1,
        type: 'critical',
        title: 'Multiple Failed Login Attempts',
        description: 'IP: 192.168.1.999 • User: admin • 5 attempts in 10 minutes',
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        status: 'active',
        risk: 'high'
      },
      {
        id: 2,
        type: 'warning',
        title: 'Unusual Access Pattern',
        description: 'User: mike.operator • Accessing admin functions',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        status: 'active',
        risk: 'medium'
      },
      {
        id: 3,
        type: 'warning',
        title: 'Configuration Change',
        description: 'Security settings modified • User: john.admin',
        timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        status: 'active',
        risk: 'medium'
      }
    ];

    res.json({
      success: true,
      data: alerts
    });
  } catch (error) {
    console.error('Security alerts error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch security alerts',
      details: error.message 
    });
  }
});

// ── POST /security/audit-log ───────────────────────────────
// Add new audit log entry (also writes to blockchain)
router.post('/audit-log', (req, res) => {
  try {
    const { action, user, ip, resource, status = 'success', risk = 'low', details } = req.body;

    if (!action || !user) {
      return res.status(400).json({ success: false, error: 'Action and user are required' });
    }

    const newLog = {
      id: Math.max(...auditLogs.map(log => log.id), 0) + 1,
      timestamp: new Date().toISOString(),
      action, user,
      ip: ip || 'unknown',
      resource: resource || 'system',
      status, risk,
      details: details || 'Manual audit entry'
    };

    auditLogs.unshift(newLog);
    if (auditLogs.length > 1000) auditLogs = auditLogs.slice(0, 1000);

    // Write to blockchain
    const block = addBlock({ ...newLog, type: 'AUDIT_EVENT' });

    res.status(201).json({
      success: true,
      data: newLog,
      blockchain: { blockIndex: block.index, blockHash: block.hash },
      message: 'Audit log entry created and recorded on blockchain'
    });
  } catch (error) {
    console.error('Create audit log error:', error);
    res.status(500).json({ success: false, error: 'Failed to create audit log entry', details: error.message });
  }
});

// ── GET /security/compliance ───────────────────────────────
// Get compliance status and recommendations
router.get('/compliance', (req, res) => {
  try {
    const compliance = {
      overallScore: Math.floor(Math.random() * 20) + 80, // 80-100%
      categories: [
        { name: 'Access Control', score: 95, status: 'excellent' },
        { name: 'Data Protection', score: 88, status: 'good' },
        { name: 'Audit Logging', score: 92, status: 'excellent' },
        { name: 'Incident Response', score: 85, status: 'good' },
        { name: 'Security Monitoring', score: 90, status: 'excellent' },
      ],
      recommendations: [
        'Enable two-factor authentication for admin accounts',
        'Review and update password policies',
        'Implement automated security scanning',
        'Update incident response procedures'
      ],
      lastAssessment: new Date().toISOString(),
      nextAssessment: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    };

    res.json({
      success: true,
      data: compliance
    });
  } catch (error) {
    console.error('Compliance error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch compliance data',
      details: error.message 
    });
  }
});

// ── GET /security/blockchain ───────────────────────────────
// Get full blockchain audit chain
router.get('/blockchain', (req, res) => {
  try {
    const { limit = 20, offset = 0 } = req.query;
    const fullChain = getChain();
    const stats = getStats();
    const paginated = fullChain.slice(-(parseInt(limit) + parseInt(offset))).reverse().slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    res.json({
      success: true,
      data: {
        blocks: paginated,
        stats,
        total: fullChain.length,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ── GET /security/blockchain/validate ─────────────────────
// Validate the entire chain integrity
router.get('/blockchain/validate', (req, res) => {
  try {
    const result = validateChain();
    const stats = getStats();
    res.json({ success: true, data: { ...result, ...stats } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ── POST /security/blockchain/record ──────────────────────
// Manually record any event to the blockchain
router.post('/blockchain/record', (req, res) => {
  try {
    const { event, user, details, resource } = req.body;
    if (!event) return res.status(400).json({ success: false, error: 'Event is required' });

    const block = addBlock({
      type: 'MANUAL_RECORD',
      event, user: user || 'system',
      resource: resource || 'system',
      details: details || '',
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({
      success: true,
      data: block,
      message: `Event recorded at block #${block.index}`
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;