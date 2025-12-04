class NotificationService {
    constructor(models) {
        this.models = models;
    }

    async createNotification(userId, type, title, message, data = null, expiresAt = null) {
        try {
            const { notifications } = this.models;

            const notification = await notifications.create({
                user_id: userId,
                type: type,
                title: title,
                message: message,
                data: data,
                expires_at: expiresAt
            });

            return notification;
        } catch (error) {
            console.error('Error creating notification:', error);
            throw error;
        }
    }

    async getUserNotifications(userId, limit = 50, offset = 0) {
        try {
            const { notifications } = this.models;
            const { Op } = require('sequelize');

            const userNotifications = await notifications.findAll({
                where: {
                    user_id: userId,
                    [Op.or]: [
                        { expires_at: null },
                        { expires_at: { [Op.gt]: new Date() } }
                    ]
                },
                order: [['created_at', 'DESC']],
                limit: limit,
                offset: offset
            });

            return userNotifications;
        } catch (error) {
            console.error('Error getting user notifications:', error);
            throw error;
        }
    }

    async getUnreadCount(userId) {
        try {
            const { notifications } = this.models;
            const { Op } = require('sequelize');

            const count = await notifications.count({
                where: {
                    user_id: userId,
                    is_read: false,
                    [Op.or]: [
                        { expires_at: null },
                        { expires_at: { [Op.gt]: new Date() } }
                    ]
                }
            });

            return count;
        } catch (error) {
            console.error('Error getting unread count:', error);
            throw error;
        }
    }

    async markAsRead(notificationId, userId) {
        try {
            const { notifications } = this.models;

            await notifications.update(
                {
                    is_read: true,
                    read_at: new Date()
                },
                {
                    where: {
                        id: notificationId,
                        user_id: userId
                    }
                }
            );

            return true;
        } catch (error) {
            console.error('Error marking notification as read:', error);
            throw error;
        }
    }

    async markAllAsRead(userId) {
        try {
            const { notifications } = this.models;

            await notifications.update(
                {
                    is_read: true,
                    read_at: new Date()
                },
                {
                    where: {
                        user_id: userId,
                        is_read: false
                    }
                }
            );

            return true;
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            throw error;
        }
    }

    async deleteNotification(notificationId, userId) {
        try {
            const { notifications } = this.models;

            await notifications.destroy({
                where: {
                    id: notificationId,
                    user_id: userId
                }
            });

            return true;
        } catch (error) {
            console.error('Error deleting notification:', error);
            throw error;
        }
    }

    // Auto notification methods
    async notifyLargeTransaction(userId, transaction) {
        const amount = parseFloat(transaction.amount);
        const threshold = 100000000; // 100M VND

        if (amount >= threshold) {
            await this.createNotification(
                userId,
                'warning',
                'Giao dịch lớn',
                `Giao dịch ${amount.toLocaleString('vi-VN')} VNĐ cần được kiểm tra`,
                { transaction_id: transaction.id, amount: amount },
                new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Expires in 7 days
            );
        }
    }

    async notifyProjectOverBudget(userId, project, currentAmount, budgetAmount) {
        const percentage = (currentAmount / budgetAmount) * 100;

        if (percentage >= 90) {
            await this.createNotification(
                userId,
                'warning',
                'Dự án sắp vượt ngân sách',
                `Dự án ${project.name} đã sử dụng ${percentage.toFixed(1)}% ngân sách`,
                {
                    project_id: project.id,
                    current_amount: currentAmount,
                    budget_amount: budgetAmount,
                    percentage: percentage
                },
                new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // Expires in 3 days
            );
        }
    }

    async notifyProjectNegativeBalance(userId, project, balance) {
        await this.createNotification(
            userId,
            'error',
            'Dự án âm tiền',
            `Dự án ${project.name} có số dư âm: ${balance.toLocaleString('vi-VN')} VNĐ`,
            {
                project_id: project.id,
                balance: balance
            },
            new Date(Date.now() + 1 * 24 * 60 * 60 * 1000) // Expires in 1 day
        );
    }

    async notifyImportCompleted(userId, result) {
        await this.createNotification(
            userId,
            'success',
            'Import hoàn thành',
            `Đã import ${result.created} giao dịch, bỏ qua ${result.skipped} giao dịch trùng lặp`,
            {
                created: result.created,
                skipped: result.skipped,
                source_file_id: result.source_file_id
            },
            new Date(Date.now() + 24 * 60 * 60 * 1000) // Expires in 1 day
        );
    }

    async notifyRuleApplied(userId, affectedCount) {
        if (affectedCount > 0) {
            await this.createNotification(
                userId,
                'info',
                'Áp dụng quy tắc',
                `Đã áp dụng quy tắc cho ${affectedCount} giao dịch`,
                { affected_count: affectedCount },
                new Date(Date.now() + 2 * 60 * 60 * 1000) // Expires in 2 hours
            );
        }
    }

    async cleanupExpiredNotifications() {
        try {
            const { notifications } = this.models;
            const { Op } = require('sequelize');

            const deletedCount = await notifications.destroy({
                where: {
                    expires_at: {
                        [Op.lt]: new Date()
                    }
                }
            });

            console.log(`Cleaned up ${deletedCount} expired notifications`);
            return deletedCount;
        } catch (error) {
            console.error('Error cleaning up expired notifications:', error);
            throw error;
        }
    }
}

module.exports = NotificationService;








