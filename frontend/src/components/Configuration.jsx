// ─────────────────────────────────────────────────────────
// Configuration Page  (components/Configuration.jsx)
// ─────────────────────────────────────────────────────────
// Settings page with profile, stock thresholds, notification
// preferences, data management, and API info.
// ─────────────────────────────────────────────────────────

import { useState } from 'react';
import {
  FaUser,
  FaBell,
  FaDatabase,
  FaShieldAlt,
  FaSave,
  FaCheckCircle,
  FaTrash,
  FaDownload,
  FaServer,
  FaCog,
} from 'react-icons/fa';

function Configuration() {
  // ── Profile settings ───────────────────────────────────
  const [profile, setProfile] = useState({
    name: 'Admin',
    email: 'admin@smartinv.io',
    role: 'Manager',
    company: 'SmartInv Corp',
  });

  // ── Stock alert settings ───────────────────────────────
  const [stockSettings, setStockSettings] = useState({
    defaultMinStock: 10,
    criticalThreshold: 25,    // percent
    warningThreshold: 50,     // percent
    autoReorder: false,
  });

  // ── Notification settings ──────────────────────────────
  const [notifications, setNotifications] = useState({
    lowStockEmail: true,
    lowStockBrowser: true,
    dailyReport: false,
    weeklyReport: true,
    soundEffects: true,
  });

  // ── Display settings ──────────────────────────────────
  const [display, setDisplay] = useState({
    itemsPerPage: 25,
    dateFormat: 'US',
    showQuantityBars: true,
    compactMode: false,
  });

  const [saved, setSaved] = useState('');

  const handleSave = (section) => {
    setSaved(section);
    setTimeout(() => setSaved(''), 2500);
  };

  const handleProfileChange = (e) =>
    setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleExportCSV = () => {
    alert('Export feature will download all materials as CSV. Coming in next update!');
  };

  const handleClearData = () => {
    if (window.confirm('⚠️ This will delete ALL materials from the database. Are you sure?')) {
      alert('Bulk delete is not connected yet. Use the Materials page to remove items individually.');
    }
  };

  return (
    <div className="config-page">
      {/* ═══════ PROFILE SECTION ═══════ */}
      <div className="config-section">
        <div className="config-section-header">
          <div className="config-icon config-icon--blue"><FaUser /></div>
          <div>
            <h3>Profile Settings</h3>
            <p>Manage your account and company details</p>
          </div>
        </div>

        <div className="config-body">
          <div className="config-grid">
            <div className="config-field">
              <label>Full Name</label>
              <input name="name" value={profile.name} onChange={handleProfileChange} />
            </div>
            <div className="config-field">
              <label>Email Address</label>
              <input name="email" type="email" value={profile.email} onChange={handleProfileChange} />
            </div>
            <div className="config-field">
              <label>Role</label>
              <select name="role" value={profile.role} onChange={handleProfileChange}>
                <option>Manager</option>
                <option>Admin</option>
                <option>Viewer</option>
                <option>Warehouse Staff</option>
              </select>
            </div>
            <div className="config-field">
              <label>Company</label>
              <input name="company" value={profile.company} onChange={handleProfileChange} />
            </div>
          </div>
          <div className="config-actions">
            <button className="config-save-btn" onClick={() => handleSave('profile')}>
              <FaSave /> Save Profile
            </button>
            {saved === 'profile' && <span className="config-saved"><FaCheckCircle /> Saved!</span>}
          </div>
        </div>
      </div>

      {/* ═══════ STOCK ALERT THRESHOLDS ═══════ */}
      <div className="config-section">
        <div className="config-section-header">
          <div className="config-icon config-icon--red"><FaShieldAlt /></div>
          <div>
            <h3>Stock Alert Thresholds</h3>
            <p>Configure when low-stock warnings trigger</p>
          </div>
        </div>

        <div className="config-body">
          <div className="config-grid">
            <div className="config-field">
              <label>Default Min Stock Level</label>
              <input
                type="number" min="0"
                value={stockSettings.defaultMinStock}
                onChange={(e) => setStockSettings({ ...stockSettings, defaultMinStock: Number(e.target.value) })}
              />
              <span className="config-hint">Applied to new materials by default</span>
            </div>
            <div className="config-field">
              <label>Critical Threshold (%)</label>
              <input
                type="number" min="0" max="100"
                value={stockSettings.criticalThreshold}
                onChange={(e) => setStockSettings({ ...stockSettings, criticalThreshold: Number(e.target.value) })}
              />
              <span className="config-hint">Red alert below this % of min stock</span>
            </div>
            <div className="config-field">
              <label>Warning Threshold (%)</label>
              <input
                type="number" min="0" max="100"
                value={stockSettings.warningThreshold}
                onChange={(e) => setStockSettings({ ...stockSettings, warningThreshold: Number(e.target.value) })}
              />
              <span className="config-hint">Yellow alert below this % of min stock</span>
            </div>
            <div className="config-field">
              <label>Auto-Reorder</label>
              <div className="config-toggle-row">
                <label className="config-toggle">
                  <input
                    type="checkbox"
                    checked={stockSettings.autoReorder}
                    onChange={(e) => setStockSettings({ ...stockSettings, autoReorder: e.target.checked })}
                  />
                  <span className="toggle-slider" />
                </label>
                <span className="toggle-label">
                  {stockSettings.autoReorder ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              <span className="config-hint">Automatically flag reorder when stock is critical</span>
            </div>
          </div>
          <div className="config-actions">
            <button className="config-save-btn" onClick={() => handleSave('stock')}>
              <FaSave /> Save Thresholds
            </button>
            {saved === 'stock' && <span className="config-saved"><FaCheckCircle /> Saved!</span>}
          </div>
        </div>
      </div>

      {/* ═══════ NOTIFICATIONS ═══════ */}
      <div className="config-section">
        <div className="config-section-header">
          <div className="config-icon config-icon--purple"><FaBell /></div>
          <div>
            <h3>Notifications</h3>
            <p>Choose how you want to be alerted</p>
          </div>
        </div>

        <div className="config-body">
          <div className="config-toggles">
            {[
              { key: 'lowStockEmail',   label: 'Low stock email alerts',    desc: 'Get emailed when items run low' },
              { key: 'lowStockBrowser', label: 'Browser notifications',     desc: 'Show desktop push notifications' },
              { key: 'dailyReport',     label: 'Daily inventory report',    desc: 'Receive a daily summary email' },
              { key: 'weeklyReport',    label: 'Weekly inventory report',   desc: 'Receive a weekly summary email' },
              { key: 'soundEffects',    label: 'Sound effects',             desc: 'Play sounds for actions & alerts' },
            ].map((item) => (
              <div key={item.key} className="config-toggle-item">
                <div>
                  <strong>{item.label}</strong>
                  <span>{item.desc}</span>
                </div>
                <label className="config-toggle">
                  <input
                    type="checkbox"
                    checked={notifications[item.key]}
                    onChange={(e) =>
                      setNotifications({ ...notifications, [item.key]: e.target.checked })
                    }
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
            ))}
          </div>
          <div className="config-actions">
            <button className="config-save-btn" onClick={() => handleSave('notif')}>
              <FaSave /> Save Notifications
            </button>
            {saved === 'notif' && <span className="config-saved"><FaCheckCircle /> Saved!</span>}
          </div>
        </div>
      </div>

      {/* ═══════ DISPLAY SETTINGS ═══════ */}
      <div className="config-section">
        <div className="config-section-header">
          <div className="config-icon config-icon--green"><FaCog /></div>
          <div>
            <h3>Display Settings</h3>
            <p>Customize how data appears in the app</p>
          </div>
        </div>

        <div className="config-body">
          <div className="config-grid">
            <div className="config-field">
              <label>Items Per Page</label>
              <select
                value={display.itemsPerPage}
                onChange={(e) => setDisplay({ ...display, itemsPerPage: Number(e.target.value) })}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <div className="config-field">
              <label>Date Format</label>
              <select
                value={display.dateFormat}
                onChange={(e) => setDisplay({ ...display, dateFormat: e.target.value })}
              >
                <option value="US">MM/DD/YYYY (US)</option>
                <option value="EU">DD/MM/YYYY (EU)</option>
                <option value="ISO">YYYY-MM-DD (ISO)</option>
              </select>
            </div>
          </div>
          <div className="config-toggles" style={{ marginTop: '12px' }}>
            {[
              { key: 'showQuantityBars', label: 'Show quantity bars',   desc: 'Visual bars in materials table' },
              { key: 'compactMode',      label: 'Compact mode',        desc: 'Reduce spacing for more data' },
            ].map((item) => (
              <div key={item.key} className="config-toggle-item">
                <div>
                  <strong>{item.label}</strong>
                  <span>{item.desc}</span>
                </div>
                <label className="config-toggle">
                  <input
                    type="checkbox"
                    checked={display[item.key]}
                    onChange={(e) =>
                      setDisplay({ ...display, [item.key]: e.target.checked })
                    }
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
            ))}
          </div>
          <div className="config-actions">
            <button className="config-save-btn" onClick={() => handleSave('display')}>
              <FaSave /> Save Display Settings
            </button>
            {saved === 'display' && <span className="config-saved"><FaCheckCircle /> Saved!</span>}
          </div>
        </div>
      </div>

      {/* ═══════ DATA MANAGEMENT ═══════ */}
      <div className="config-section">
        <div className="config-section-header">
          <div className="config-icon config-icon--orange"><FaDatabase /></div>
          <div>
            <h3>Data Management</h3>
            <p>Export, import, and manage your inventory data</p>
          </div>
        </div>

        <div className="config-body">
          <div className="config-data-actions">
            <button className="config-data-btn config-data-btn--export" onClick={handleExportCSV}>
              <FaDownload /> Export as CSV
              <span>Download all materials data</span>
            </button>
            <button className="config-data-btn config-data-btn--danger" onClick={handleClearData}>
              <FaTrash /> Clear All Data
              <span>Remove all materials (irreversible)</span>
            </button>
          </div>
        </div>
      </div>

      {/* ═══════ SYSTEM INFO ═══════ */}
      <div className="config-section config-section--muted">
        <div className="config-section-header">
          <div className="config-icon config-icon--gray"><FaServer /></div>
          <div>
            <h3>System Info</h3>
            <p>API and infrastructure details</p>
          </div>
        </div>

        <div className="config-body">
          <div className="config-info-grid">
            <div className="config-info-item">
              <span className="config-info-label">Backend URL</span>
              <span className="config-info-value">http://localhost:5000</span>
            </div>
            <div className="config-info-item">
              <span className="config-info-label">Database</span>
              <span className="config-info-value">PostgreSQL (AWS RDS)</span>
            </div>
            <div className="config-info-item">
              <span className="config-info-label">AWS Region</span>
              <span className="config-info-value">ap-south-1</span>
            </div>
            <div className="config-info-item">
              <span className="config-info-label">Voice Engine</span>
              <span className="config-info-value">Amazon Transcribe</span>
            </div>
            <div className="config-info-item">
              <span className="config-info-label">App Version</span>
              <span className="config-info-value">1.0.0</span>
            </div>
            <div className="config-info-item">
              <span className="config-info-label">Framework</span>
              <span className="config-info-value">React + Vite</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Configuration;
