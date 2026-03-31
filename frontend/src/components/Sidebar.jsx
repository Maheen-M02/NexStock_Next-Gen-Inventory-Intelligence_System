// ─────────────────────────────────────────────────────────
// Enterprise Sidebar Navigation
// ─────────────────────────────────────────────────────────

import { 
  FaBoxes, FaChartBar, FaMicrophone, FaCog, FaWarehouse,
  FaChartLine, FaBell, FaUsers, FaShieldAlt, FaDownload,
  FaFileAlt, FaGlobe, FaRocket
} from 'react-icons/fa';

function Sidebar({ activeView, onViewChange, notifications = [] }) {
  const lowStockCount = notifications.filter(n => n.type === 'warning').length;

  return (
    <aside className="sidebar">
      {/* ── Enterprise Logo ── */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <FaWarehouse />
        </div>
        <div className="logo-text">
          <h2>NexStock</h2>
          <span>Inventory Management</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {/* ── Analytics & Overview ── */}
        <div className="nav-section">
          <p className="nav-label">Analytics</p>
          <a
            href="#"
            className={`nav-item ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onViewChange('dashboard'); }}
          >
            <FaChartBar />
            <span>Executive Dashboard</span>
          </a>
          <a
            href="#"
            className={`nav-item ${activeView === 'reports' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onViewChange('reports'); }}
          >
            <FaChartLine />
            <span>Advanced Reports</span>
            <span className="nav-badge">Pro</span>
          </a>
        </div>

        {/* ── Inventory Management ── */}
        <div className="nav-section">
          <p className="nav-label">Inventory</p>
          <a
            href="#"
            className={`nav-item ${activeView === 'materials' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onViewChange('materials'); }}
          >
            <FaBoxes />
            <span>Materials Management</span>
            {lowStockCount > 0 && (
              <span className="nav-badge nav-badge--alert">{lowStockCount}</span>
            )}
          </a>
          <a
            href="#"
            className={`nav-item ${activeView === 'voice' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onViewChange('voice'); }}
          >
            <FaMicrophone />
            <span>AI Voice Assistant</span>
            <span className="nav-badge">AI</span>
          </a>
        </div>

        {/* ── Enterprise Features ── */}
        <div className="nav-section">
          <p className="nav-label">Enterprise</p>
          <a
            href="#"
            className={`nav-item ${activeView === 'users' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onViewChange('users'); }}
          >
            <FaUsers />
            <span>User Management</span>
          </a>
          <a
            href="#"
            className={`nav-item ${activeView === 'security' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onViewChange('security'); }}
          >
            <FaShieldAlt />
            <span>Security & Audit</span>
          </a>
          <a
            href="#"
            className={`nav-item ${activeView === 'integrations' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onViewChange('integrations'); }}
          >
            <FaGlobe />
            <span>Integrations</span>
          </a>
        </div>

        {/* ── System ── */}
        <div className="nav-section">
          <p className="nav-label">System</p>
          <a
            href="#"
            className={`nav-item ${activeView === 'config' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onViewChange('config'); }}
          >
            <FaCog />
            <span>Configuration</span>
          </a>
          <a
            href="#"
            className={`nav-item ${activeView === 'exports' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onViewChange('exports'); }}
          >
            <FaDownload />
            <span>Data Export</span>
          </a>
        </div>
      </nav>

      {/* ── Enterprise User Profile ── */}
      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            <FaRocket />
          </div>
          <div className="user-details">
            <p className="user-name">System Administrator</p>
            <p className="user-role">Enterprise License</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
