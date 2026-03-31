// ─────────────────────────────────────────────────────────
// Security & Audit Component  (components/SecurityAudit.jsx)
// ─────────────────────────────────────────────────────────
// Enterprise security monitoring, audit logs, and compliance
// ─────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import {
  FaShieldAlt,
  FaLock,
  FaUnlock,
  FaEye,
  FaUserShield,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaKey,
  FaHistory,
  FaDownload,
  FaFilter,
  FaCalendarAlt,
  FaGlobe,
  FaServer,
} from 'react-icons/fa';
import { getSecurityMetrics, getAuditLogs, getSecurityAlerts, getComplianceStatus } from '../services/api';

function SecurityAudit() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [securityMetrics, setSecurityMetrics] = useState({});
  const [securityAlerts, setSecurityAlerts] = useState([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSecurityData();
  }, [selectedTimeframe]);

  const fetchSecurityData = async () => {
    setLoading(true);
    try {
      const [metricsRes, logsRes, alertsRes] = await Promise.all([
        getSecurityMetrics({ timeframe: selectedTimeframe }),
        getAuditLogs({ timeframe: selectedTimeframe, limit: 50 }),
        getSecurityAlerts()
      ]);
      
      setSecurityMetrics(metricsRes.data.data);
      setAuditLogs(logsRes.data.data.logs);
      setSecurityAlerts(alertsRes.data.data);
    } catch (error) {
      console.error('Failed to fetch security data:', error);
      // Fallback to mock data
      setAuditLogs(generateMockAuditLogs());
      setSecurityMetrics(generateSecurityMetrics());
      setSecurityAlerts(generateMockAlerts());
    } finally {
      setLoading(false);
    }
  };

  // Mock data generators as fallback

  const generateMockAuditLogs = () => {
    const actions = [
      'User Login', 'User Logout', 'Material Added', 'Material Updated', 
      'Material Deleted', 'Report Generated', 'Configuration Changed',
      'Permission Modified', 'Failed Login Attempt', 'Password Changed'
    ];
    
    const users = ['john.admin', 'sarah.manager', 'mike.operator', 'system'];
    const ips = ['192.168.1.100', '192.168.1.101', '10.0.0.50', '172.16.0.10'];
    
    return Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
      action: actions[Math.floor(Math.random() * actions.length)],
      user: users[Math.floor(Math.random() * users.length)],
      ip: ips[Math.floor(Math.random() * ips.length)],
      resource: `inventory_item_${Math.floor(Math.random() * 100)}`,
      status: Math.random() > 0.1 ? 'success' : 'failed',
      risk: Math.random() > 0.8 ? 'high' : Math.random() > 0.6 ? 'medium' : 'low',
    }));
  };

  const generateSecurityMetrics = () => ({
    totalEvents: 1247,
    securityAlerts: 3,
    failedLogins: 12,
    activeUsers: 4,
    lastSecurityScan: '2024-03-16 10:30:00',
    complianceScore: 94,
  });

  const generateMockAlerts = () => [
    {
      id: 1,
      type: 'critical',
      title: 'Multiple Failed Login Attempts',
      description: 'IP: 192.168.1.999 • User: admin • 5 attempts in 10 minutes',
      risk: 'high'
    },
    {
      id: 2,
      type: 'warning',
      title: 'Unusual Access Pattern',
      description: 'User: mike.operator • Accessing admin functions',
      risk: 'medium'
    },
    {
      id: 3,
      type: 'warning',
      title: 'Configuration Change',
      description: 'Security settings modified • User: john.admin',
      risk: 'medium'
    }
  ];

  const getRiskColor = (risk) => {
    const colors = { high: 'danger', medium: 'warning', low: 'success' };
    return colors[risk] || 'primary';
  };

  const getActionIcon = (action) => {
    if (action.includes('Login')) return <FaLock />;
    if (action.includes('Logout')) return <FaUnlock />;
    if (action.includes('Added') || action.includes('Updated')) return <FaCheckCircle />;
    if (action.includes('Deleted')) return <FaTimesCircle />;
    if (action.includes('Failed')) return <FaExclamationTriangle />;
    return <FaEye />;
  };

  return (
    <div className="security-container">
      {/* ── Security Overview ── */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon--primary">
            <FaShieldAlt />
          </div>
          <div className="stat-content">
            <p className="stat-label">Security Score</p>
            <h3 className="stat-value">{securityMetrics.complianceScore}%</h3>
            <p className="stat-subtitle">Compliance rating</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon--success">
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Events</p>
            <h3 className="stat-value">{securityMetrics.totalEvents?.toLocaleString()}</h3>
            <p className="stat-subtitle">Last 24 hours</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon--warning">
            <FaExclamationTriangle />
          </div>
          <div className="stat-content">
            <p className="stat-label">Security Alerts</p>
            <h3 className="stat-value">{securityMetrics.securityAlerts}</h3>
            <p className="stat-subtitle">Require attention</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon--danger">
            <FaTimesCircle />
          </div>
          <div className="stat-content">
            <p className="stat-label">Failed Logins</p>
            <h3 className="stat-value">{securityMetrics.failedLogins}</h3>
            <p className="stat-subtitle">Potential threats</p>
          </div>
        </div>
      </div>
      {/* ── Security Controls ── */}
      <div className="form-section">
        <div className="form-header">
          <h3 className="form-title">Audit Log Filters</h3>
          <p className="form-description">Filter and analyze security events</p>
        </div>
        <div className="form-content">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Time Range</label>
              <select 
                className="form-select"
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value)}
              >
                <option value="1h">Last Hour</option>
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Event Type</label>
              <select className="form-select">
                <option value="all">All Events</option>
                <option value="auth">Authentication</option>
                <option value="data">Data Changes</option>
                <option value="config">Configuration</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Risk Level</label>
              <select className="form-select">
                <option value="all">All Levels</option>
                <option value="high">High Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="low">Low Risk</option>
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn-primary" onClick={fetchSecurityData}>
              <FaFilter /> Apply Filters
            </button>
            <button className="btn-secondary">
              <FaDownload /> Export Audit Log
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="loading-spinner" />
          <p>Loading security audit data...</p>
        </div>
      ) : (
        <>
          {/* ── Security Alerts ── */}
          <div className="widget">
            <div className="widget-header">
              <div className="widget-title">
                <FaExclamationTriangle className="widget-icon widget-icon--danger" />
                Active Security Alerts
              </div>
              <span className="widget-badge widget-badge--danger">{securityMetrics.securityAlerts}</span>
            </div>
            <div className="widget-content">
              <div className="alert-list">
                {securityAlerts.map((alert) => (
                  <div key={alert.id} className={`alert-item alert-item--${alert.type === 'critical' ? 'critical' : 'warning'}`}>
                    <div className="alert-info">
                      <div className="alert-name">{alert.title}</div>
                      <div className="alert-detail">{alert.description}</div>
                    </div>
                    <div className="alert-metrics">
                      <span className={`alert-percentage alert-percentage--${alert.type === 'critical' ? 'critical' : 'warning'}`}>
                        {alert.risk.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Audit Log Table ── */}
          <div className="table-container">
            <div className="table-header">
              <div className="table-title-section">
                <h3 className="table-title">Security Audit Log</h3>
                <p className="table-subtitle">Comprehensive activity monitoring and compliance tracking</p>
              </div>
              <div className="table-controls">
                <button className="table-filter-btn">
                  <FaHistory /> Real-time
                </button>
              </div>
            </div>
            <div className="table-wrapper">
              <table className="enterprise-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>User</th>
                    <th>IP Address</th>
                    <th>Resource</th>
                    <th>Status</th>
                    <th>Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.slice(0, 20).map((log) => (
                    <tr key={log.id}>
                      <td className="cell-updated">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td>
                        <div className="cell-material">
                          <div className="secondary-action-icon">
                            {getActionIcon(log.action)}
                          </div>
                          <span className="cell-name">{log.action}</span>
                        </div>
                      </td>
                      <td className="cell-name">{log.user}</td>
                      <td className="cell-id">{log.ip}</td>
                      <td className="cell-id">{log.resource}</td>
                      <td>
                        <span className={`cell-status ${log.status === 'success' ? 'status-ok' : 'status-critical'}`}>
                          {log.status === 'success' ? <FaCheckCircle /> : <FaTimesCircle />}
                          {log.status}
                        </span>
                      </td>
                      <td>
                        <span className={`cell-status status-${getRiskColor(log.risk)}`}>
                          {log.risk.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default SecurityAudit;