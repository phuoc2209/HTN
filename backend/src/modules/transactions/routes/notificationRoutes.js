const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../../middlewares/authMiddleware');
const notificationController = require('../controllers/notificationController');

// Get user notifications
router.get('/', requireAuth(['admin', 'accountant', 'project_manager', 'viewer', 'partner']), notificationController.getNotifications);

// Get unread count
router.get('/unread-count', requireAuth(['admin', 'accountant', 'project_manager', 'viewer', 'partner']), notificationController.getUnreadCount);

// Mark notification as read
router.put('/:id/read', requireAuth(['admin', 'accountant', 'project_manager', 'viewer', 'partner']), notificationController.markAsRead);

// Mark all notifications as read
router.put('/mark-all-read', requireAuth(['admin', 'accountant', 'project_manager', 'viewer', 'partner']), notificationController.markAllAsRead);

// Delete notification
router.delete('/:id', requireAuth(['admin', 'accountant', 'project_manager', 'viewer', 'partner']), notificationController.deleteNotification);

// Create notification (for testing or manual creation)
router.post('/', requireAuth(['admin', 'accountant']), notificationController.createNotification);

module.exports = router;








