const express = require('express');
const activityController = require('../controllers/activityController');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', auth, activityController.getRecentActivities);

module.exports = router;
