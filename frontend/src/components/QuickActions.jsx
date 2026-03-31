// ─────────────────────────────────────────────────────────
// Enterprise Quick Actions Widget
// ─────────────────────────────────────────────────────────

import {
  FaPlus, FaMicrophone, FaFileExport, FaExclamationTriangle,
  FaChartLine, FaUsers, FaCog, FaDownload, FaUpload,
  FaSearch, FaBell, FaShieldAlt
} from 'react-icons/fa';

function QuickActions({ onViewChange }) {
  const primaryActions = [
    {
      icon: <FaPlus />,
      label: 'Add Material',
      desc: 'Create new inventory item',
      color: 'var(--brand-gradient)',
      onClick: () => onViewChange('materials'),
      category: 'primary'
    },
    {
      icon: <FaMicrophone />,
      label: 'Voice Assistant',
      desc: 'AI-powered voice commands',
      color: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
      onClick: () => onViewChange('voice'),
      category: 'primary'
    },
    {
      icon: <FaChartLine />,
      label: 'Analytics',
      desc: 'View detailed reports',
      color: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
      onClick: () => onViewChange('reports'),
      category: 'primary'
    },
    {
      icon: <FaExclamationTriangle />,
      label: 'Stock Alerts',
      desc: 'Review low stock items',
      color: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
      onClick: () => onViewChange('materials'),
      category: 'primary'
    }
  ];

  const secondaryActions = [
    {
      icon: <FaDownload />,
      label: 'Export Data',
      desc: 'Download reports',
      onClick: () => alert('Export feature - Enterprise functionality coming soon!')
    },
    {
      icon: <FaUpload />,
      label: 'Import Data',
      desc: 'Bulk upload materials',
      onClick: () => alert('Import feature - Enterprise functionality coming soon!')
    },
    {
      icon: <FaUsers />,
      label: 'User Management',
      desc: 'Manage team access',
      onClick: () => onViewChange('users')
    },
    {
      icon: <FaShieldAlt />,
      label: 'Security Audit',
      desc: 'Review system logs',
      onClick: () => onViewChange('security')
    },
    {
      icon: <FaBell />,
      label: 'Notifications',
      desc: 'Configure alerts',
      onClick: () => onViewChange('config')
    },
    {
      icon: <FaCog />,
      label: 'System Settings',
      desc: 'Configure system',
      onClick: () => onViewChange('config')
    }
  ];

  return (
    <div className="quick-actions-section">
      {/* Primary Actions */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            <span className="widget-icon widget-icon--primary">⚡</span>
            Quick Actions
          </div>
          <span className="widget-badge">Essential</span>
        </div>
        <div className="widget-content">
          <div className="primary-actions-grid">
            {primaryActions.map((action) => (
              <button
                key={action.label}
                className="primary-action-card"
                onClick={action.onClick}
              >
                <div className="action-icon-wrapper">
                  <div 
                    className="action-icon-primary" 
                    style={{ background: action.color }}
                  >
                    {action.icon}
                  </div>
                </div>
                <div className="action-content">
                  <h4 className="action-title">{action.label}</h4>
                  <p className="action-description">{action.desc}</p>
                </div>
                <div className="action-arrow">→</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Actions */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            <span className="widget-icon widget-icon--secondary">🔧</span>
            Enterprise Tools
          </div>
          <span className="widget-badge">Advanced</span>
        </div>
        <div className="widget-content">
          <div className="secondary-actions-grid">
            {secondaryActions.map((action) => (
              <button
                key={action.label}
                className="secondary-action-card"
                onClick={action.onClick}
              >
                <div className="secondary-action-icon">
                  {action.icon}
                </div>
                <div className="secondary-action-content">
                  <span className="secondary-action-label">{action.label}</span>
                  <span className="secondary-action-desc">{action.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuickActions;
