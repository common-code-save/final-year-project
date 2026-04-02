const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const systemConfigController = require('../controllers/systemConfigController');
const auth = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

// All admin routes require authentication and admin role
router.use(auth);
router.use(isAdmin);

router.get('/dashboard-stats', adminController.getDashboardStats);
router.get('/activity', adminController.getAuditLogs);
router.get('/activity/stats', adminController.getAuditLogStats);
router.get('/monitoring', adminController.getSystemMonitoring);
router.get('/inventory', adminController.getInventoryData);
router.get('/reports', adminController.getReportsData);
router.get('/departments', adminController.getDepartmentsData);

// System Configuration
router.get('/config', systemConfigController.getConfig);
router.put('/config', systemConfigController.updateConfig);

module.exports = router;
