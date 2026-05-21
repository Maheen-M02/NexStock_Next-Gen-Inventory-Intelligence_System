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
  FaCubes,
  FaLink,
  FaFingerprint,
  FaSyncAlt,
} from 'react-icons/fa';
import { getSecurityMetrics, getAuditLogs, getSecurityAlerts, getComplianceStatus, getBlockchain, validateBlockchain, recordToBlockchain } from '../services/api';

function SecurityAudit() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [securityMetrics, setSecurityMetrics] = useState({});
  const [securityAlerts, setSecurityAlerts] = useState([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('audit');
  const [blockchain, setBlockchain] = useState({ blocks: [], stats: null });
  const [chainValid, setChainValid] = useState(null);
  const [blockchainLoading, setBlockchainLoading] = useState(false);
  const [recordEvent, setRecordEvent] = useState({ event: '', user: '', details: '' });

  useEffect(() => {
    fetchSecurityData();
  }, [selectedTimeframe]);

  useEffect(() => {
    if (activeTab === 'blockchain') fetchBlockchainData();
  }, [activeTab]);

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

  const fetchBlockchainData = async () => {
    setBlockchainLoading(true);
    try {
      const [chainRes, validRes] = await Promise.all([
        getBlockchain({ limit: 30 }),
        validateBlockchain(),
      ]);
      setBlockchain(chainRes.data.data);
      setChainValid(validRes.data.data);
    } catch (err) {
      console.error('Blockchain fetch failed:', err);
    } finally {
      setBlockchainLoading(false);
    }
  };

  const handleRecordEvent = async () => {
    if (!recordEvent.event) return;
    try {
      await recordToBlockchain(recordEvent);
      setRecordEvent({ event: '', user: '', details: '' });
      fetchBlockchainData();
    } catch (err) {
      console.error('Record failed:', err);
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
      {/* ── Tab Navigation ── */}
      <div className="form-section" style={{ marginBottom: '0', borderBottom: 'none' }}>
        <div style={{ display: 'flex', gap: '8px', padding: '0 0 16px 0' }}>
          {[
            { id: 'audit', label: 'Security Audit', icon: <FaShieldAlt /> },
            { id: 'blockchain', label: 'Blockchain Ledger', icon: <FaCubes /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>
      {/* ── Audit Tab ── */}
      {activeTab === 'audit' && (<>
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
      {/* ── end audit tab ── */}
      </>)}

      {/* ── Blockchain Tab ── */}
      {activeTab === 'blockchain' && (
        <div>
          {/* Chain Stats */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon stat-icon--primary"><FaCubes /></div>
              <div className="stat-content">
                <p className="stat-label">Total Blocks</p>
                <h3 className="stat-value">{blockchain.stats?.totalBlocks ?? '—'}</h3>
                <p className="stat-subtitle">In audit chain</p>
              </div>
            </div>
            <div className="stat-card">
              <div className={`stat-icon stat-icon--${chainValid?.valid ? 'success' : 'danger'}`}><FaFingerprint /></div>
              <div className="stat-content">
                <p className="stat-label">Chain Integrity</p>
                <h3 className="stat-value" style={{ fontSize: '1.2rem' }}>{chainValid?.valid ? 'VALID' : 'TAMPERED'}</h3>
                <p className="stat-subtitle">{chainValid?.reason}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon stat-icon--warning"><FaLink /></div>
              <div className="stat-content">
                <p className="stat-label">Latest Block</p>
                <h3 className="stat-value">#{blockchain.stats?.latestBlock ?? '—'}</h3>
                <p className="stat-subtitle">Most recent entry</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon stat-icon--success"><FaShieldAlt /></div>
              <div className="stat-content">
                <p className="stat-label">Genesis Block</p>
                <h3 className="stat-value" style={{ fontSize: '0.85rem' }}>
                  {blockchain.stats?.genesisTime ? new Date(blockchain.stats.genesisTime).toLocaleDateString() : '—'}
                </h3>
                <p className="stat-subtitle">Chain start date</p>
              </div>
            </div>
          </div>

          {/* Latest Hash */}
          {blockchain.stats?.latestHash && (
            <div className="widget" style={{ marginBottom: '24px' }}>
              <div className="widget-header">
                <div className="widget-title"><FaFingerprint className="widget-icon widget-icon--primary" /> Latest Block Hash</div>
                <button className="btn-secondary" style={{ fontSize: '12px', padding: '6px 12px' }} onClick={fetchBlockchainData}>
                  <FaSyncAlt /> Refresh
                </button>
              </div>
              <div className="widget-content">
                <code style={{
                  display: 'block', background: 'var(--bg-secondary)', padding: '12px 16px',
                  borderRadius: '8px', fontFamily: 'monospace', fontSize: '13px',
                  color: 'var(--accent-primary)', wordBreak: 'break-all', letterSpacing: '0.5px'
                }}>
                  {blockchain.stats.latestHash}
                </code>
              </div>
            </div>
          )}

          {/* Record Event */}
          <div className="form-section" style={{ marginBottom: '24px' }}>
            <div className="form-header">
              <h3 className="form-title">Record Event to Blockchain</h3>
              <p className="form-description">Immutably log any event to the audit chain</p>
            </div>
            <div className="form-content">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Event</label>
                  <input className="form-input" placeholder="e.g. Inventory Audit Completed"
                    value={recordEvent.event}
                    onChange={e => setRecordEvent(p => ({ ...p, event: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">User</label>
                  <input className="form-input" placeholder="e.g. john.admin"
                    value={recordEvent.user}
                    onChange={e => setRecordEvent(p => ({ ...p, user: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Details</label>
                  <input className="form-input" placeholder="Optional details"
                    value={recordEvent.details}
                    onChange={e => setRecordEvent(p => ({ ...p, details: e.target.value }))} />
                </div>
              </div>
              <div className="form-actions">
                <button className="btn-primary" onClick={handleRecordEvent} disabled={!recordEvent.event}>
                  <FaCubes /> Record to Blockchain
                </button>
                <button className="btn-secondary" onClick={fetchBlockchainData}>
                  <FaSyncAlt /> Validate Chain
                </button>
              </div>
            </div>
          </div>

          {/* Block Explorer */}
          <div className="table-container">
            <div className="table-header">
              <div className="table-title-section">
                <h3 className="table-title">Block Explorer</h3>
                <p className="table-subtitle">Immutable audit trail — each block cryptographically linked to the previous</p>
              </div>
              <span className={`widget-badge widget-badge--${chainValid?.valid ? 'success' : 'danger'}`}>
                {chainValid?.valid ? 'Chain Valid' : 'Chain Invalid'}
              </span>
            </div>
            {blockchainLoading ? (
              <div className="loading"><div className="loading-spinner" /><p>Loading blockchain...</p></div>
            ) : (
              <div className="table-wrapper">
                <table className="enterprise-table">
                  <thead>
                    <tr>
                      <th>Block #</th>
                      <th>Timestamp</th>
                      <th>Event</th>
                      <th>User</th>
                      <th>Block Hash</th>
                      <th>Prev Hash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blockchain.blocks.map((block) => (
                      <tr key={block.index}>
                        <td className="cell-id">
                          <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>#{block.index}</span>
                          {block.index === 0 && <span className="nav-badge" style={{ marginLeft: '6px' }}>Genesis</span>}
                        </td>
                        <td className="cell-updated">{new Date(block.timestamp).toLocaleString()}</td>
                        <td className="cell-name">{block.data?.event || block.data?.action || 'System'}</td>
                        <td className="cell-id">{block.data?.user || '—'}</td>
                        <td>
                          <code style={{ fontSize: '11px', color: 'var(--accent-primary)', fontFamily: 'monospace' }}>
                            {block.hash.slice(0, 16)}…
                          </code>
                        </td>
                        <td>
                          <code style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                            {block.previousHash.slice(0, 16)}…
                          </code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SecurityAudit;