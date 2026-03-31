// ─────────────────────────────────────────────────────────
// User Management Component  (components/UserManagement.jsx)
// ─────────────────────────────────────────────────────────
// Enterprise user management with roles, permissions, and audit
// ─────────────────────────────────────────────────────────

import { useState, useEffect } from 'react';
import {
  FaUser,
  FaUsers,
  FaUserPlus,
  FaUserEdit,
  FaUserTimes,
  FaShieldAlt,
  FaKey,
  FaEye,
  FaEyeSlash,
  FaCheck,
  FaTimes,
  FaCrown,
  FaUserCog,
  FaCalendarAlt,
  FaEnvelope,
  FaPhone,
} from 'react-icons/fa';
import { getAllUsers, getUserStats, createUser, updateUser, deleteUser, getRolesAndPermissions } from '../services/api';

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [userStats, setUserStats] = useState({});
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddUser, setShowAddUser] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'Warehouse Staff',
    department: '',
    phone: '',
  });

  // Fetch data on component mount
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [usersRes, statsRes, rolesRes] = await Promise.all([
        getAllUsers(),
        getUserStats(),
        getRolesAndPermissions()
      ]);
      
      setUsers(usersRes.data.data);
      setUserStats(statsRes.data.data);
      setRoles(rolesRes.data.data.roles);
      setPermissions(rolesRes.data.data.permissions);
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      // Fallback to mock data
      setUsers(mockUsers);
      setUserStats(mockStats);
      setRoles(mockRoles);
      setPermissions(mockPermissions);
    } finally {
      setLoading(false);
    }
  };

  // Mock data as fallback
  const mockUsers = [
    {
      id: 1,
      name: 'John Administrator',
      email: 'john.admin@company.com',
      role: 'Super Admin',
      status: 'active',
      lastLogin: '2024-03-16 14:30',
      permissions: ['all'],
      avatar: 'JA',
      phone: '+1 (555) 123-4567',
      department: 'IT Operations',
      joinDate: '2023-01-15',
    },
    {
      id: 2,
      name: 'Sarah Manager',
      email: 'sarah.manager@company.com',
      role: 'Inventory Manager',
      status: 'active',
      lastLogin: '2024-03-16 13:45',
      permissions: ['inventory.read', 'inventory.write', 'reports.read'],
      avatar: 'SM',
      phone: '+1 (555) 234-5678',
      department: 'Warehouse Operations',
      joinDate: '2023-03-20',
    },
    {
      id: 3,
      name: 'Mike Operator',
      email: 'mike.operator@company.com',
      role: 'Warehouse Staff',
      status: 'active',
      lastLogin: '2024-03-16 12:15',
      permissions: ['inventory.read', 'materials.update'],
      avatar: 'MO',
      phone: '+1 (555) 345-6789',
      department: 'Warehouse Operations',
      joinDate: '2023-06-10',
    },
    {
      id: 4,
      name: 'Lisa Viewer',
      email: 'lisa.viewer@company.com',
      role: 'Read Only',
      status: 'inactive',
      lastLogin: '2024-03-10 16:20',
      permissions: ['inventory.read'],
      avatar: 'LV',
      phone: '+1 (555) 456-7890',
      department: 'Finance',
      joinDate: '2023-09-05',
    },
  ];

  const mockStats = {
    totalUsers: 4,
    activeUsers: 3,
    adminUsers: 1,
    inactiveUsers: 1,
  };

  const mockRoles = [
    { id: 'super_admin', name: 'Super Admin', icon: <FaCrown />, color: 'danger' },
    { id: 'inventory_manager', name: 'Inventory Manager', icon: <FaUserCog />, color: 'primary' },
    { id: 'warehouse_staff', name: 'Warehouse Staff', icon: <FaUser />, color: 'success' },
    { id: 'read_only', name: 'Read Only', icon: <FaEye />, color: 'warning' },
  ];

  const mockPermissions = [
    { id: 'inventory.read', name: 'View Inventory', category: 'Inventory' },
    { id: 'inventory.write', name: 'Modify Inventory', category: 'Inventory' },
    { id: 'inventory.delete', name: 'Delete Items', category: 'Inventory' },
    { id: 'reports.read', name: 'View Reports', category: 'Reports' },
    { id: 'reports.export', name: 'Export Reports', category: 'Reports' },
    { id: 'users.manage', name: 'Manage Users', category: 'Administration' },
    { id: 'system.config', name: 'System Configuration', category: 'Administration' },
  ];

  const handleAddUser = async () => {
    try {
      const response = await createUser(newUser);
      setUsers([...users, response.data.data]);
      setNewUser({ name: '', email: '', role: 'Warehouse Staff', department: '', phone: '' });
      setShowAddUser(false);
      // Refresh stats
      const statsRes = await getUserStats();
      setUserStats(statsRes.data.data);
    } catch (error) {
      console.error('Failed to create user:', error);
      alert('Failed to create user. Please try again.');
    }
  };

  const toggleUserStatus = async (userId) => {
    try {
      const user = users.find(u => u.id === userId);
      const newStatus = user.status === 'active' ? 'inactive' : 'active';
      
      await updateUser(userId, { status: newStatus });
      setUsers(users.map(u => 
        u.id === userId ? { ...u, status: newStatus } : u
      ));
      
      // Refresh stats
      const statsRes = await getUserStats();
      setUserStats(statsRes.data.data);
    } catch (error) {
      console.error('Failed to update user:', error);
      alert('Failed to update user status. Please try again.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(userId);
        setUsers(users.filter(u => u.id !== userId));
        
        // Refresh stats
        const statsRes = await getUserStats();
        setUserStats(statsRes.data.data);
      } catch (error) {
        console.error('Failed to delete user:', error);
        alert('Failed to delete user. Please try again.');
      }
    }
  };

  const getRoleColor = (role) => {
    const roleColors = {
      'Super Admin': 'danger',
      'Inventory Manager': 'primary',
      'Warehouse Staff': 'success',
      'Read Only': 'warning',
    };
    return roleColors[role] || 'primary';
  };

  return (
    <div className="users-container">
      {loading ? (
        <div className="loading">
          <div className="loading-spinner" />
          <p>Loading user management data...</p>
        </div>
      ) : (
        <>
          {/* ── User Statistics ── */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon stat-icon--primary">
                <FaUsers />
              </div>
              <div className="stat-content">
                <p className="stat-label">Total Users</p>
                <h3 className="stat-value">{userStats.totalUsers || users.length}</h3>
                <p className="stat-subtitle">Across all departments</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-icon--success">
                <FaCheck />
              </div>
              <div className="stat-content">
                <p className="stat-label">Active Users</p>
                <h3 className="stat-value">{userStats.activeUsers || users.filter(u => u.status === 'active').length}</h3>
                <p className="stat-subtitle">Currently online</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-icon--warning">
                <FaShieldAlt />
              </div>
              <div className="stat-content">
                <p className="stat-label">Admin Users</p>
                <h3 className="stat-value">{userStats.adminUsers || users.filter(u => u.role.includes('Admin')).length}</h3>
                <p className="stat-subtitle">Elevated privileges</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-icon--danger">
                <FaUserTimes />
              </div>
              <div className="stat-content">
                <p className="stat-label">Inactive Users</p>
                <h3 className="stat-value">{userStats.inactiveUsers || users.filter(u => u.status === 'inactive').length}</h3>
                <p className="stat-subtitle">Require attention</p>
              </div>
            </div>
          </div>

      {/* ── Add User Form ── */}
      {showAddUser && (
        <div className="form-section">
          <div className="form-header">
            <h3 className="form-title">Add New User</h3>
            <p className="form-description">Create a new user account with appropriate permissions</p>
          </div>
          <div className="form-content">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="user@company.com"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  className="form-select"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="Warehouse Staff">Warehouse Staff</option>
                  <option value="Inventory Manager">Inventory Manager</option>
                  <option value="Read Only">Read Only</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input
                  type="text"
                  className="form-input"
                  value={newUser.department}
                  onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                  placeholder="e.g., Warehouse Operations"
                />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn-primary" onClick={handleAddUser}>
                <FaUserPlus /> Create User
              </button>
              <button className="btn-secondary" onClick={() => setShowAddUser(false)}>
                <FaTimes /> Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Users Table ── */}
      <div className="table-container">
        <div className="table-header">
          <div className="table-title-section">
            <h3 className="table-title">User Management</h3>
            <p className="table-subtitle">Manage user accounts, roles, and permissions</p>
          </div>
          <div className="table-controls">
            <button 
              className="btn-primary"
              onClick={() => setShowAddUser(!showAddUser)}
            >
              <FaUserPlus /> Add User
            </button>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="enterprise-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="cell-material">
                      <div className="material-avatar">{user.avatar}</div>
                      <div className="material-info">
                        <div className="material-name">{user.name}</div>
                        <div className="material-sku">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`cell-status status-${getRoleColor(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="cell-name">{user.department}</td>
                  <td>
                    <span className={`cell-status ${user.status === 'active' ? 'status-ok' : 'status-critical'}`}>
                      {user.status === 'active' ? <FaCheck /> : <FaTimes />}
                      {user.status}
                    </span>
                  </td>
                  <td className="cell-updated">{user.lastLogin}</td>
                  <td>
                    <div className="cell-actions">
                      <button 
                        className="action-btn action-btn--edit"
                        title="Edit User"
                        onClick={() => setSelectedUser(user)}
                      >
                        <FaUserEdit />
                      </button>
                      <button 
                        className="action-btn action-btn--save"
                        title="Toggle Status"
                        onClick={() => toggleUserStatus(user.id)}
                      >
                        {user.status === 'active' ? <FaEyeSlash /> : <FaEye />}
                      </button>
                      <button 
                        className="action-btn action-btn--delete"
                        title="Delete User"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        <FaUserTimes />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Role Permissions Matrix ── */}
      <div className="widget">
        <div className="widget-header">
          <div className="widget-title">
            <FaKey className="widget-icon widget-icon--primary" />
            Role Permissions Matrix
          </div>
          <span className="widget-badge">Security</span>
        </div>
        <div className="widget-content">
          <div className="permissions-matrix">
            <div className="permissions-header">
              <div className="permission-role">Permission</div>
              {roles.map(role => (
                <div key={role.id} className="permission-role">
                  {role.icon} {role.name}
                </div>
              ))}
            </div>
            {permissions.map(permission => (
              <div key={permission.id} className="permission-row">
                <div className="permission-name">
                  <strong>{permission.name}</strong>
                  <span>{permission.category}</span>
                </div>
                {roles.map(role => (
                  <div key={role.id} className="permission-cell">
                    <span className={`permission-status ${
                      role.id === 'super_admin' || 
                      (role.id === 'inventory_manager' && permission.category !== 'Administration') ||
                      (role.id === 'warehouse_staff' && permission.id.includes('inventory.read')) ||
                      (role.id === 'read_only' && permission.id === 'inventory.read')
                        ? 'granted' : 'denied'
                    }`}>
                      {role.id === 'super_admin' || 
                       (role.id === 'inventory_manager' && permission.category !== 'Administration') ||
                       (role.id === 'warehouse_staff' && permission.id.includes('inventory.read')) ||
                       (role.id === 'read_only' && permission.id === 'inventory.read')
                        ? <FaCheck /> : <FaTimes />}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}

export default UserManagement;