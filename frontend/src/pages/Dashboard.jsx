// ─────────────────────────────────────────────────────────
// Enterprise Dashboard Page
// ─────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import { getAllMaterials } from '../services/api';
import { 
  FaSyncAlt, FaChartBar, FaBoxes, FaBell, FaSearch, 
  FaFilter, FaDownload, FaPlus, FaCog, FaUser
} from 'react-icons/fa';
import Sidebar           from '../components/Sidebar';
import StatsCards         from '../components/StatsCards';
import LowStockAlerts     from '../components/LowStockAlerts';
import CategoryBreakdown  from '../components/CategoryBreakdown';
import QuickActions       from '../components/QuickActions';
import InventorySummary   from '../components/InventorySummary';
import AddMaterialForm    from '../components/AddMaterialForm';
import MaterialsTable     from '../components/MaterialsTable';
import VoiceAssistant     from '../components/VoiceAssistant';
import Configuration     from '../components/Configuration';
import UserManagement    from '../components/UserManagement';
import SecurityAudit     from '../components/SecurityAudit';
// import Integrations      from '../components/Integrations';
import AdvancedReports   from '../components/AdvancedReports';

function Dashboard() {
  const [materials, setMaterials]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [activeView, setActiveView]   = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState([]);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const res = await getAllMaterials();
      setMaterials(res.data);
      setError('');
      
      // Generate notifications for low stock items
      const lowStockItems = res.data.filter(item => item.quantity <= item.min_stock);
      setNotifications(lowStockItems.map(item => ({
        id: item.id,
        type: 'warning',
        title: 'Low Stock Alert',
        message: `${item.name} is running low (${item.quantity}/${item.min_stock})`,
        timestamp: new Date()
      })));
    } catch (err) {
      setError('Failed to connect to the server. Please check your connection and try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchMaterials(); 
    
    // Auto-refresh every 60 seconds
    const interval = setInterval(fetchMaterials, 60000);
    return () => clearInterval(interval);
  }, []);

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 18 ? 'Good Afternoon' : 'Good Evening';
  const dateStr = now.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  // ── Header config per view ─────────────────────────────
  const headers = {
    dashboard: {
      title: `${greeting}, Administrator`,
      subtitle: `${dateStr} • ${materials.length} items in inventory`,
      icon: <FaChartBar />,
    },
    materials: {
      title: 'Materials Management',
      subtitle: `Manage your inventory • ${materials.length} total items`,
      icon: <FaBoxes />,
    },
    voice: {
      title: 'AI Voice Assistant',
      subtitle: 'Intelligent inventory management with voice commands',
      icon: '🎙️',
    },
    config: {
      title: 'System Configuration',
      subtitle: 'Manage settings, preferences, and system parameters',
      icon: <FaCog />,
    },
    users: {
      title: 'User Management',
      subtitle: 'Manage user accounts, roles, and permissions',
      icon: <FaUser />,
    },
    security: {
      title: 'Security & Audit',
      subtitle: 'Monitor security events and compliance status',
      icon: '🛡️',
    },
    integrations: {
      title: 'Enterprise Integrations',
      subtitle: 'Connect with third-party systems and APIs',
      icon: '🌐',
    },
    reports: {
      title: 'Advanced Analytics',
      subtitle: 'Comprehensive reporting and business intelligence',
      icon: '📊',
    },
  };

  const header = headers[activeView] || headers.dashboard;

  return (
    <div className="app-layout">
      <Sidebar 
        activeView={activeView} 
        onViewChange={setActiveView}
        notifications={notifications}
      />

      <main className="main-content">
        {/* ── Enterprise Header ── */}
        <header className="top-bar">
          <div className="header-left">
            <h1>{header.title}</h1>
            <p className="top-bar-subtitle">{header.subtitle}</p>
          </div>
          
          <div className="header-right">
            {activeView === 'materials' && (
              <div className="search-container">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search materials..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
            )}
            
            <button className="header-btn" title="Notifications">
              <FaBell />
              {notifications.length > 0 && (
                <span className="notification-badge">{notifications.length}</span>
              )}
            </button>
            
            {activeView !== 'voice' && (
              <button 
                className="refresh-btn" 
                onClick={fetchMaterials} 
                title="Refresh data"
                disabled={loading}
              >
                <FaSyncAlt className={loading ? 'spin' : ''} />
                Refresh
              </button>
            )}
            
            <div className="user-menu">
              <FaUser />
            </div>
          </div>
        </header>

        <div className="content-container">
          {error && (
            <div className="error-banner">
              <FaBell />
              {error}
            </div>
          )}

          {/* ═══════════════════════════════════════════════════
              DASHBOARD VIEW — Executive Overview
              ═══════════════════════════════════════════════════ */}
          {activeView === 'dashboard' && (
            <>
              {loading && materials.length === 0 ? (
                <div className="loading">
                  <div className="loading-spinner" />
                  <p>Loading inventory analytics...</p>
                </div>
              ) : (
                <>
                  <StatsCards materials={materials} />
                  
                  <div className="dashboard-grid">
                    <LowStockAlerts materials={materials} />
                    <CategoryBreakdown materials={materials} />
                  </div>

                  <QuickActions onViewChange={setActiveView} />
                </>
              )}
            </>
          )}

          {/* ═══════════════════════════════════════════════════
              MATERIALS VIEW — Full Management Interface
              ═══════════════════════════════════════════════════ */}
          {activeView === 'materials' && (
            <>
              {loading && materials.length === 0 ? (
                <div className="loading">
                  <div className="loading-spinner" />
                  <p>Loading materials database...</p>
                </div>
              ) : (
                <>
                  <InventorySummary materials={materials} />
                  <AddMaterialForm onMaterialAdded={fetchMaterials} />
                  <MaterialsTable 
                    materials={materials} 
                    onRefresh={fetchMaterials}
                    searchQuery={searchQuery}
                  />
                </>
              )}
            </>
          )}

          {/* ═══════════════════════════════════════════════════
              VOICE ASSISTANT VIEW
              ═══════════════════════════════════════════════════ */}
          {activeView === 'voice' && (
            <VoiceAssistant onInventoryChange={fetchMaterials} />
          )}

          {/* ═══════════════════════════════════════════════════
              CONFIGURATION VIEW
              ═══════════════════════════════════════════════════ */}
          {activeView === 'config' && (
            <Configuration />
          )}

          {/* ═══════════════════════════════════════════════════
              USER MANAGEMENT VIEW
              ═══════════════════════════════════════════════════ */}
          {activeView === 'users' && (
            <UserManagement />
          )}

          {/* ═══════════════════════════════════════════════════
              SECURITY & AUDIT VIEW
              ═══════════════════════════════════════════════════ */}
          {activeView === 'security' && (
            <SecurityAudit />
          )}

          {/* ═══════════════════════════════════════════════════
              INTEGRATIONS VIEW
              ═══════════════════════════════════════════════════ */}
          {activeView === 'integrations' && (
            <div className="form-section">
              <div className="form-header">
                <h3 className="form-title">Enterprise Integrations</h3>
                <p className="form-description">Connect with third-party systems and APIs</p>
              </div>
              <div className="form-content">
                <div className="loading">
                  <div className="loading-spinner" />
                  <p>Integration module will be available in the next update...</p>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════
              ADVANCED REPORTS VIEW
              ═══════════════════════════════════════════════════ */}
          {activeView === 'reports' && (
            <AdvancedReports materials={materials} />
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
