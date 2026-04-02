const { getPool } = require('../config/database');
const AuditLog = require('../models/auditLogModel');

// @desc    Get system configuration
// @route   GET /api/admin/config
// @access  Private/Admin
const getConfig = async (req, res) => {
  try {
    const pool = getPool();

    const [rows] = await pool.query('SELECT config_key, config_value FROM system_config');

    const config = {
      hospitalInfo: {
        name: 'Medical Record System Hospital',
        address: '123 Healthcare Ave, Medical City, MC 12345',
        phone: '+1 234 567 8900',
        email: 'info@mrshospital.com',
        website: 'https://mrshospital.com',
        license: 'HL-2024-001234'
      },
      systemSettings: {
        sessionTimeout: 30,
        maxLoginAttempts: 5,
        passwordExpiry: 90,
        backupFrequency: 'daily',
        maintenanceMode: false,
        debugMode: false,
        timezone: 'America/New_York',
        dateFormat: 'YYYY-MM-DD',
        language: 'en'
      },
      emailSettings: {
        smtpHost: 'smtp.mrshospital.com',
        smtpPort: 587,
        senderEmail: 'noreply@mrshospital.com',
        senderName: 'MRS notifications',
        enableSSL: true
      }
    };

    rows.forEach(row => {
      if (row.config_key === 'hospitalInfo' && row.config_value) {
        config.hospitalInfo = { ...config.hospitalInfo, ...row.config_value };
      } else if (row.config_key === 'systemSettings' && row.config_value) {
        config.systemSettings = { ...config.systemSettings, ...row.config_value };
      } else if (row.config_key === 'emailSettings' && row.config_value) {
        config.emailSettings = { ...config.emailSettings, ...row.config_value };
      }
    });

    res.status(200).json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Get config error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update system configuration
// @route   PUT /api/admin/config
// @access  Private/Admin
const updateConfig = async (req, res) => {
  try {
    const pool = getPool();
    const { hospitalInfo, systemSettings, emailSettings } = req.body;
    const userId = req.user._id;

    if (hospitalInfo) {
      await pool.query(
        `INSERT INTO system_config (config_key, config_value, updated_by)
         VALUES ('hospitalInfo', ?, ?)
         ON DUPLICATE KEY UPDATE config_value = VALUES(config_value), updated_by = VALUES(updated_by), updated_at = NOW()`,
        [JSON.stringify(hospitalInfo), userId]
      );
    }

    if (systemSettings) {
      await pool.query(
        `INSERT INTO system_config (config_key, config_value, updated_by)
         VALUES ('systemSettings', ?, ?)
         ON DUPLICATE KEY UPDATE config_value = VALUES(config_value), updated_by = VALUES(updated_by), updated_at = NOW()`,
        [JSON.stringify(systemSettings), userId]
      );
    }

    if (emailSettings) {
      await pool.query(
        `INSERT INTO system_config (config_key, config_value, updated_by)
         VALUES ('emailSettings', ?, ?)
         ON DUPLICATE KEY UPDATE config_value = VALUES(config_value), updated_by = VALUES(updated_by), updated_at = NOW()`,
        [JSON.stringify(emailSettings), userId]
      );
    }

    try {
      await AuditLog.logActivity(userId, 'UPDATE', 'system_config', null, null, { hospitalInfo, systemSettings, emailSettings }, req);
    } catch (e) {
      console.log('Audit logging failed:', e.message);
    }

    res.status(200).json({
      success: true,
      message: 'System configuration updated successfully'
    });
  } catch (error) {
    console.error('Update config error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getConfig,
  updateConfig
};
