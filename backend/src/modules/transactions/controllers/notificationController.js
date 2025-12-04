const NotificationService = require('../services/notificationService');

exports.getNotifications = async (req, res) => {
    try {
        const notificationService = new NotificationService(req.models);
        const { limit = 50, offset = 0 } = req.query;

        const notifications = await notificationService.getUserNotifications(
            req.user.id,
            parseInt(limit),
            parseInt(offset)
        );

        return res.json({ success: true, data: notifications });
    } catch (error) {
        console.error('Error getting notifications:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi lấy thông báo'
        });
    }
};

exports.getUnreadCount = async (req, res) => {
    try {
        const notificationService = new NotificationService(req.models);
        const count = await notificationService.getUnreadCount(req.user.id);

        return res.json({ success: true, data: { count } });
    } catch (error) {
        console.error('Error getting unread count:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi lấy số lượng thông báo chưa đọc'
        });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        const notificationService = new NotificationService(req.models);
        const { id } = req.params;

        await notificationService.markAsRead(id, req.user.id);

        return res.json({ success: true, message: 'Đã đánh dấu đã đọc' });
    } catch (error) {
        console.error('Error marking notification as read:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi đánh dấu đã đọc'
        });
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        const notificationService = new NotificationService(req.models);

        await notificationService.markAllAsRead(req.user.id);

        return res.json({ success: true, message: 'Đã đánh dấu tất cả đã đọc' });
    } catch (error) {
        console.error('Error marking all notifications as read:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi đánh dấu tất cả đã đọc'
        });
    }
};

exports.deleteNotification = async (req, res) => {
    try {
        const notificationService = new NotificationService(req.models);
        const { id } = req.params;

        await notificationService.deleteNotification(id, req.user.id);

        return res.json({ success: true, message: 'Đã xóa thông báo' });
    } catch (error) {
        console.error('Error deleting notification:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi xóa thông báo'
        });
    }
};

exports.createNotification = async (req, res) => {
    try {
        const notificationService = new NotificationService(req.models);
        const { type, title, message, data, expires_at } = req.body;

        const notification = await notificationService.createNotification(
            req.user.id,
            type,
            title,
            message,
            data,
            expires_at ? new Date(expires_at) : null
        );

        return res.json({ success: true, data: notification });
    } catch (error) {
        console.error('Error creating notification:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi tạo thông báo'
        });
    }
};








