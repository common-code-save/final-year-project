const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const auth = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

// All report routes require authentication and admin role
router.use(auth);
router.use(isAdmin);

// Get filtered report data for dashboard display
router.get('/data', reportController.getReportData);

// Get quick summary stats
router.get('/summary', reportController.getReportSummary);

// Download report as PDF (with current filters)
router.get('/download/pdf', reportController.downloadPDF);

// Download report as Excel (with current filters)
router.get('/download/excel', reportController.downloadExcel);

module.exports = router;
