const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const AuditLog = require('../models/auditLogModel');

// Middleware to authenticate JWT token
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user || !user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token - user not found'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

// Middleware to check user role
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Middleware to check specific permissions
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const userPermissions = getUserPermissions(req.user.role);

    if (!userPermissions.includes(permission)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Get user permissions based on role
const getUserPermissions = (role) => {
  const permissions = {
    admin: [
      'manage_users', 'manage_patients', 'manage_appointments',
      'view_reports', 'manage_system', 'view_audit_logs'
    ],
    doctor: [
      'view_patients', 'manage_medical_records', 'create_prescriptions',
      'view_lab_results', 'manage_appointments'
    ],
    nurse: [
      'register_patients', 'manage_appointments', 'record_vitals',
      'administer_medications', 'view_patient_records'
    ],
    patient: [
      'view_own_records', 'book_appointments', 'view_own_prescriptions',
      'view_own_lab_results', 'update_profile'
    ],
    lab_technician: [
      'view_tests', 'enter_results', 'manage_equipment',
      'view_test_orders'
    ],
    pharmacist: [
      'view_prescriptions', 'dispense_medication', 'manage_inventory',
      'view_dispensing_records'
    ],
    receptionist: [
      'register_patients', 'manage_appointments', 'manage_queue',
      'manage_billing', 'view_reports', 'check_in_patients'
    ]
  };

  return permissions[role] || [];
};

// Log user activity for audit
const logActivity = async (userId, action, tableName, recordId, oldValues = null, newValues = null, req = null) => {
  try {
    await AuditLog.logActivity(userId, action, tableName, recordId, oldValues, newValues, req);
  } catch (error) {
    console.error('Failed to log activity:', error.message);
  }
};

module.exports = {
  authenticateToken,
  requireRole,
  requirePermission,
  getUserPermissions,
  logActivity
};
