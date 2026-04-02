const { getPool } = require('../config/database');
const AuditLog = require('../models/auditLogModel');

// @desc    Get comprehensive admin dashboard stats
// @route   GET /api/admin/dashboard-stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const pool = getPool();

    const [
      [userRows],
      [patientRows],
      [appointmentRows],
      [labRows],
      [prescriptionRows],
      [deptRows],
      [inventoryRows],
      [recentAppointments],
      [recentUsers],
      [recentLabTests],
      [approvalRows]
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) as total FROM users'),
      pool.query('SELECT COUNT(*) as total FROM patients'),
      pool.query('SELECT COUNT(*) as total FROM appointments'),
      pool.query('SELECT COUNT(*) as total FROM lab_tests'),
      pool.query('SELECT COUNT(*) as total FROM prescriptions'),
      pool.query('SELECT COUNT(*) as total FROM departments'),
      pool.query('SELECT COUNT(*) as total FROM inventory'),
      pool.query("SELECT COUNT(*) as total FROM appointments WHERE DATE(appointment_date) = CURDATE()"),
      pool.query("SELECT COUNT(*) as total FROM users WHERE created_at >= NOW() - INTERVAL 7 DAY"),
      pool.query("SELECT COUNT(*) as total FROM lab_tests WHERE status = 'completed'"),
      pool.query("SELECT approval_status, COUNT(*) as count FROM users GROUP BY approval_status")
    ]);

    const approvalStats = { pending: 0, approved: 0, rejected: 0 };
    approvalRows.forEach(r => { approvalStats[r.approval_status] = r.count; });

    const [appointmentsByStatus] = await pool.query(
      "SELECT status, COUNT(*) as count FROM appointments GROUP BY status"
    );
    const apptStats = {};
    appointmentsByStatus.forEach(r => { apptStats[r.status] = r.count; });

    const [labByStatus] = await pool.query(
      "SELECT status, COUNT(*) as count FROM lab_tests GROUP BY status"
    );
    const labStats = {};
    labByStatus.forEach(r => { labStats[r.status] = r.count; });

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: userRows[0].total,
          newThisWeek: recentUsers[0].total,
          byApprovalStatus: approvalStats
        },
        patients: { total: patientRows[0].total },
        appointments: {
          total: appointmentRows[0].total,
          today: recentAppointments[0].total,
          byStatus: apptStats
        },
        labTests: {
          total: labRows[0].total,
          completed: recentLabTests[0].total,
          byStatus: labStats
        },
        prescriptions: { total: prescriptionRows[0].total },
        departments: { total: deptRows[0].total },
        inventory: { total: inventoryRows[0].total }
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get audit logs with pagination, filtering, and user info
// @route   GET /api/admin/activity
// @access  Private/Admin
const getAuditLogs = async (req, res) => {
  try {
    const pool = getPool();
    const { page = 1, limit = 20, action, user_id, search, start_date, end_date } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let whereClause = 'WHERE 1=1';
    const values = [];

    if (action && action !== 'all') {
      whereClause += ' AND al.action = ?';
      values.push(action);
    }
    if (user_id) {
      whereClause += ' AND al.user_id = ?';
      values.push(parseInt(user_id));
    }
    if (search) {
      whereClause += ' AND (al.action LIKE ? OR al.table_name LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ?)';
      const searchPattern = `%${search}%`;
      values.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }
    if (start_date) {
      whereClause += ' AND al.created_at >= ?';
      values.push(start_date);
    }
    if (end_date) {
      whereClause += ' AND al.created_at <= ?';
      values.push(end_date);
    }

    const [logs] = await pool.query(`
      SELECT al.*, u.first_name, u.last_name, u.role as user_role, u.username
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ${whereClause}
      ORDER BY al.created_at DESC
      LIMIT ? OFFSET ?
    `, [...values, parseInt(limit), offset]);

    const [countRows] = await pool.query(`
      SELECT COUNT(*) as total FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ${whereClause}
    `, values);

    const [statsRows] = await pool.query(`
      SELECT action, COUNT(*) as count FROM audit_logs GROUP BY action
    `);

    const stats = { total: countRows[0].total, byAction: {} };
    statsRows.forEach(r => { stats.byAction[r.action] = r.count; });

    res.status(200).json({
      success: true,
      data: {
        logs: logs.map(log => ({
          id: log.id,
          action: log.action,
          table_name: log.table_name,
          record_id: log.record_id,
          old_values: log.old_values,
          new_values: log.new_values,
          ip_address: log.ip_address,
          created_at: log.created_at,
          user: log.user_id ? {
            id: log.user_id,
            first_name: log.first_name,
            last_name: log.last_name,
            role: log.user_role,
            username: log.username
          } : null
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countRows[0].total,
          pages: Math.ceil(countRows[0].total / parseInt(limit))
        },
        stats
      }
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get audit log statistics
// @route   GET /api/admin/activity/stats
// @access  Private/Admin
const getAuditLogStats = async (req, res) => {
  try {
    const pool = getPool();

    const [actionCounts] = await pool.query(`
      SELECT action, COUNT(*) as count FROM audit_logs GROUP BY action ORDER BY count DESC
    `);

    const [dailyCounts] = await pool.query(`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM audit_logs
      WHERE created_at >= NOW() - INTERVAL 30 DAY
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);

    const [userCounts] = await pool.query(`
      SELECT u.first_name, u.last_name, u.role, COUNT(*) as count
      FROM audit_logs al
      JOIN users u ON al.user_id = u.id
      GROUP BY al.user_id, u.first_name, u.last_name, u.role
      ORDER BY count DESC
      LIMIT 10
    `);

    const [totalRows] = await pool.query('SELECT COUNT(*) as total FROM audit_logs');

    res.status(200).json({
      success: true,
      data: {
        total: totalRows[0].total,
        byAction: actionCounts,
        dailyActivity: dailyCounts,
        topUsers: userCounts
      }
    });
  } catch (error) {
    console.error('Get audit log stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get system monitoring data
// @route   GET /api/admin/monitoring
// @access  Private/Admin
const getSystemMonitoring = async (req, res) => {
  try {
    const pool = getPool();

    const [dbStatus] = await pool.query('SELECT 1 as connected');

    const [activeUsers] = await pool.query(
      "SELECT COUNT(*) as total FROM users WHERE is_active = 1"
    );

    const [tableStats] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM patients) as patients,
        (SELECT COUNT(*) FROM appointments) as appointments,
        (SELECT COUNT(*) FROM lab_tests) as lab_tests,
        (SELECT COUNT(*) FROM prescriptions) as prescriptions,
        (SELECT COUNT(*) FROM audit_logs) as audit_logs,
        (SELECT COUNT(*) FROM medical_records) as medical_records
    `);

    res.status(200).json({
      success: true,
      data: {
        database: { connected: dbStatus.length > 0, type: 'MySQL' },
        activeUsers: activeUsers[0].total,
        tableStats: tableStats[0],
        serverUptime: process.uptime(),
        memoryUsage: process.memoryUsage()
      }
    });
  } catch (error) {
    console.error('Get system monitoring error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get inventory data
// @route   GET /api/admin/inventory
// @access  Private/Admin
const getInventoryData = async (req, res) => {
  try {
    const pool = getPool();
    const { page = 1, limit = 20, search, category } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let whereClause = 'WHERE 1=1';
    const values = [];

    if (search) {
      whereClause += ' AND (item_name LIKE ? OR item_code LIKE ?)';
      const pattern = `%${search}%`;
      values.push(pattern, pattern);
    }
    if (category && category !== 'all') {
      whereClause += ' AND category = ?';
      values.push(category);
    }

    const [items] = await pool.query(`
      SELECT * FROM inventory ${whereClause}
      ORDER BY created_at DESC LIMIT ? OFFSET ?
    `, [...values, parseInt(limit), offset]);

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM inventory ${whereClause}`, values);

    const [lowStock] = await pool.query(`
      SELECT * FROM inventory WHERE quantity <= reorder_level AND status != 'expired' ORDER BY quantity ASC LIMIT 10
    `);

    const [meds] = await pool.query(`
      SELECT * FROM medications WHERE is_active = 1 ORDER BY name ASC LIMIT 50
    `);

    res.status(200).json({
      success: true,
      data: {
        items,
        lowStock,
        medications: meds,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countRows[0].total,
          pages: Math.ceil(countRows[0].total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get inventory data error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get reports data
// @route   GET /api/admin/reports
// @access  Private/Admin
const getReportsData = async (req, res) => {
  try {
    const pool = getPool();
    const { type = 'overview', dateRange = 'month' } = req.query;

    let dateFilter = '';
    switch (dateRange) {
      case 'week': dateFilter = 'AND created_at >= NOW() - INTERVAL 7 DAY'; break;
      case 'month': dateFilter = 'AND created_at >= NOW() - INTERVAL 30 DAY'; break;
      case 'quarter': dateFilter = 'AND created_at >= NOW() - INTERVAL 90 DAY'; break;
      case 'year': dateFilter = 'AND created_at >= NOW() - INTERVAL 365 DAY'; break;
    }

    const [patientStats] = await pool.query(`
      SELECT COUNT(*) as total,
        SUM(CASE WHEN created_at >= NOW() - INTERVAL 30 DAY THEN 1 ELSE 0 END) as thisMonth
      FROM patients
    `);

    const [appointmentStats] = await pool.query(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending
      FROM appointments
      ${dateFilter.replace('AND', 'WHERE')}
    `);

    const [labStats] = await pool.query(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
      FROM lab_tests
      ${dateFilter.replace('AND', 'WHERE')}
    `);

    const [prescriptionStats] = await pool.query(`
      SELECT COUNT(*) as total FROM prescriptions ${dateFilter.replace('AND', 'WHERE')}
    `);

    res.status(200).json({
      success: true,
      data: {
        patients: patientStats[0],
        appointments: appointmentStats[0],
        labTests: labStats[0],
        prescriptions: prescriptionStats[0]
      }
    });
  } catch (error) {
    console.error('Get reports data error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get departments data
// @route   GET /api/admin/departments
// @access  Private/Admin
const getDepartmentsData = async (req, res) => {
  try {
    const pool = getPool();

    const [departments] = await pool.query(`
      SELECT d.*,
        du.first_name as head_first_name, du.last_name as head_last_name,
        (SELECT COUNT(*) FROM department_staff ds WHERE ds.department_id = d.id) as staff_count
      FROM departments d
      LEFT JOIN doctors doc ON d.head_doctor_id = doc.id
      LEFT JOIN users du ON doc.user_id = du.id
      ORDER BY d.name ASC
    `);

    res.status(200).json({
      success: true,
      data: { departments }
    });
  } catch (error) {
    console.error('Get departments data error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAuditLogs,
  getAuditLogStats,
  getSystemMonitoring,
  getInventoryData,
  getReportsData,
  getDepartmentsData
};
