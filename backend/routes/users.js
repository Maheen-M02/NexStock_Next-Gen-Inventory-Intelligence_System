// ─────────────────────────────────────────────────────────
// Users API Routes  (routes/users.js)
// ─────────────────────────────────────────────────────────
// User management, roles, and permissions
// ─────────────────────────────────────────────────────────

const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

// Database connection
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'inventory_db',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

// Mock users data (in a real app, this would be in the database)
let users = [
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

// ── GET /users ──────────────────────────────────────────
// Get all users
router.get('/', (req, res) => {
  try {
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch users',
      details: error.message 
    });
  }
});

// ── GET /users/stats ───────────────────────────────────
// Get user statistics
router.get('/stats', (req, res) => {
  try {
    const stats = {
      totalUsers: users.length,
      activeUsers: users.filter(u => u.status === 'active').length,
      adminUsers: users.filter(u => u.role.includes('Admin')).length,
      inactiveUsers: users.filter(u => u.status === 'inactive').length,
      departments: [...new Set(users.map(u => u.department))].length,
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch user statistics',
      details: error.message 
    });
  }
});

// ── POST /users ─────────────────────────────────────────
// Create a new user
router.post('/', (req, res) => {
  try {
    const { name, email, role, department, phone } = req.body;

    if (!name || !email || !role) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, and role are required'
      });
    }

    // Check if email already exists
    if (users.find(u => u.email === email)) {
      return res.status(400).json({
        success: false,
        error: 'Email already exists'
      });
    }

    const newUser = {
      id: Math.max(...users.map(u => u.id)) + 1,
      name,
      email,
      role,
      department: department || 'Unassigned',
      phone: phone || '',
      status: 'active',
      lastLogin: 'Never',
      permissions: getRolePermissions(role),
      avatar: name.split(' ').map(n => n[0]).join('').toUpperCase(),
      joinDate: new Date().toISOString().split('T')[0],
    };

    users.push(newUser);

    res.status(201).json({
      success: true,
      data: newUser,
      message: 'User created successfully'
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create user',
      details: error.message 
    });
  }
});

// ── PUT /users/:id ──────────────────────────────────────
// Update user status
router.put('/:id', (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { status, role, department, phone } = req.body;

    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Update user fields
    if (status) users[userIndex].status = status;
    if (role) {
      users[userIndex].role = role;
      users[userIndex].permissions = getRolePermissions(role);
    }
    if (department) users[userIndex].department = department;
    if (phone) users[userIndex].phone = phone;

    res.json({
      success: true,
      data: users[userIndex],
      message: 'User updated successfully'
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update user',
      details: error.message 
    });
  }
});

// ── DELETE /users/:id ───────────────────────────────────
// Delete a user
router.delete('/:id', (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const deletedUser = users.splice(userIndex, 1)[0];

    res.json({
      success: true,
      data: deletedUser,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete user',
      details: error.message 
    });
  }
});

// ── GET /users/roles ───────────────────────────────────
// Get available roles and permissions
router.get('/roles', (req, res) => {
  try {
    const roles = [
      { id: 'super_admin', name: 'Super Admin', permissions: ['all'] },
      { id: 'inventory_manager', name: 'Inventory Manager', permissions: ['inventory.read', 'inventory.write', 'reports.read', 'reports.export'] },
      { id: 'warehouse_staff', name: 'Warehouse Staff', permissions: ['inventory.read', 'materials.update'] },
      { id: 'read_only', name: 'Read Only', permissions: ['inventory.read'] },
    ];

    const permissions = [
      { id: 'inventory.read', name: 'View Inventory', category: 'Inventory' },
      { id: 'inventory.write', name: 'Modify Inventory', category: 'Inventory' },
      { id: 'inventory.delete', name: 'Delete Items', category: 'Inventory' },
      { id: 'reports.read', name: 'View Reports', category: 'Reports' },
      { id: 'reports.export', name: 'Export Reports', category: 'Reports' },
      { id: 'users.manage', name: 'Manage Users', category: 'Administration' },
      { id: 'system.config', name: 'System Configuration', category: 'Administration' },
    ];

    res.json({
      success: true,
      data: { roles, permissions }
    });
  } catch (error) {
    console.error('Get roles error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch roles',
      details: error.message 
    });
  }
});

// Helper function to get permissions for a role
function getRolePermissions(role) {
  const rolePermissions = {
    'Super Admin': ['all'],
    'Inventory Manager': ['inventory.read', 'inventory.write', 'reports.read', 'reports.export'],
    'Warehouse Staff': ['inventory.read', 'materials.update'],
    'Read Only': ['inventory.read'],
  };
  return rolePermissions[role] || [];
}

module.exports = router;