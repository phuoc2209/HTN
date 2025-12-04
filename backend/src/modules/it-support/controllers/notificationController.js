module.exports = (models) => {
    const TicketNotification = models.TicketNotification || models.ticket_notifications;
    const Ticket = models.Ticket || models.tickets;
    const User = models.User || models.users;

    // List notifications for current user
    const listNotifications = async (req, res, next) => {
        try {
            const { is_read, page = 1, limit = 20 } = req.query;
            const where = { user_id: req.user.id };

            if (is_read !== undefined) {
                where.is_read = is_read === 'true';
            }

            const offset = (page - 1) * limit;
            const { count, rows } = await TicketNotification.findAndCountAll({
                where,
                include: [
                    {
                        model: Ticket,
                        as: 'ticket',
                        attributes: ['id', 'ticket_number', 'title', 'status']
                    }
                ],
                order: [['sent_at', 'DESC']],
                limit: parseInt(limit),
                offset
            });

            res.json({
                notifications: rows,
                total: count,
                unread: await TicketNotification.count({ where: { user_id: req.user.id, is_read: false } }),
                page: parseInt(page),
                totalPages: Math.ceil(count / limit)
            });
        } catch (error) {
            next(error);
        }
    };

    // Mark notification as read
    const markAsRead = async (req, res, next) => {
        try {
            const { id } = req.params;

            const notification = await TicketNotification.findOne({
                where: { id, user_id: req.user.id }
            });

            if (!notification) {
                return res.status(404).json({ message: 'Notification không tồn tại' });
            }

            await notification.update({ is_read: true });
            res.json(notification);
        } catch (error) {
            next(error);
        }
    };

    // Mark all notifications as read
    const markAllAsRead = async (req, res, next) => {
        try {
            await TicketNotification.update(
                { is_read: true },
                { where: { user_id: req.user.id, is_read: false } }
            );

            res.json({ message: 'Đã đánh dấu tất cả thông báo là đã đọc' });
        } catch (error) {
            next(error);
        }
    };

    return {
        listNotifications,
        markAsRead,
        markAllAsRead
    };
};
