const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.get('/', authenticateToken, notificationController.getNotifications);
router.get('/unread-count', authenticateToken, notificationController.getUnreadCount);
router.get('/stats', authenticateToken, notificationController.getNotificationStats);
router.post('/', authenticateToken, requireRole(['admin']), notificationController.createNotification);
router.put('/:id/read', authenticateToken, notificationController.markAsRead);
router.put('/mark-all-read', authenticateToken, notificationController.markAllAsRead);
router.delete('/:id', authenticateToken, notificationController.deleteNotification);
router.delete('/read', authenticateToken, notificationController.deleteReadNotifications);

module.exports = router;
