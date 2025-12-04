class AuditService {
    constructor(models) {
        this.models = models;
    }

    async logAction(req, action, objectType, objectId, beforeData = null, afterData = null) {
        try {
            const { audit_logs } = this.models;

            const logData = {
                user_id: req.user?.id || null,
                action: action,
                object_type: objectType,
                object_id: objectId,
                before_json: beforeData ? JSON.stringify(beforeData) : null,
                after_json: afterData ? JSON.stringify(afterData) : null,
                created_at: new Date()
            };

            await audit_logs.create(logData);
        } catch (error) {
            console.error('Error logging audit trail:', error);
            // Don't throw error - audit logging should not break the main operation
        }
    }

    async getAuditLogs(filters = {}) {
        try {
            const { audit_logs, users } = this.models;
            const { Op } = require('sequelize');

            let whereClause = {};

            if (filters.objectType) {
                whereClause.object_type = filters.objectType;
            }

            if (filters.objectId) {
                whereClause.object_id = filters.objectId;
            }

            if (filters.action) {
                whereClause.action = filters.action;
            }

            if (filters.userId) {
                whereClause.user_id = filters.userId;
            }

            if (filters.fromDate && filters.toDate) {
                whereClause.created_at = {
                    [Op.between]: [new Date(filters.fromDate), new Date(filters.toDate)]
                };
            } else if (filters.fromDate) {
                whereClause.created_at = {
                    [Op.gte]: new Date(filters.fromDate)
                };
            } else if (filters.toDate) {
                whereClause.created_at = {
                    [Op.lte]: new Date(filters.toDate)
                };
            }

            const logs = await audit_logs.findAll({
                where: whereClause,
                order: [['created_at', 'DESC']],
                limit: filters.limit || 100
            });

            return logs.map(log => ({
                id: log.id,
                action: log.action,
                objectType: log.object_type,
                objectId: log.object_id,
                beforeData: log.before_json ? (typeof log.before_json === 'string' ? JSON.parse(log.before_json) : log.before_json) : null,
                afterData: log.after_json ? (typeof log.after_json === 'string' ? JSON.parse(log.after_json) : log.after_json) : null,
                userId: log.user_id,
                createdAt: log.created_at
            }));
        } catch (error) {
            console.error('Error getting audit logs:', error);
            throw error;
        }
    }

    async getTransactionHistory(transactionId) {
        return this.getAuditLogs({
            objectType: 'transactions',
            objectId: transactionId,
            limit: 50
        });
    }

    async getProjectHistory(projectId) {
        return this.getAuditLogs({
            objectType: 'projects',
            objectId: projectId,
            limit: 50
        });
    }

    async cleanupOldLogs(options = {}) {
        try {
            const { audit_logs } = this.models;
            const { Op } = require('sequelize');

            const { cutoffDate, objectType, action } = options;

            let whereClause = {
                created_at: {
                    [Op.lt]: cutoffDate
                }
            };

            if (objectType) {
                whereClause.object_type = objectType;
            }

            if (action) {
                whereClause.action = action;
            }

            // Count logs to be deleted
            const countToDelete = await audit_logs.count({ where: whereClause });

            // Delete old logs
            const deletedCount = await audit_logs.destroy({ where: whereClause });

            return {
                deletedCount,
                countToDelete
            };
        } catch (error) {
            console.error('Error cleaning up old logs:', error);
            throw error;
        }
    }

    async getLogStats() {
        try {
            const { audit_logs } = this.models;
            const { Op } = require('sequelize');

            // Get total count
            const totalCount = await audit_logs.count();

            // Get count by object type
            const byObjectType = await audit_logs.findAll({
                attributes: [
                    'object_type',
                    [audit_logs.sequelize.fn('COUNT', audit_logs.sequelize.col('id')), 'count']
                ],
                group: ['object_type'],
                raw: true
            });

            // Get count by action
            const byAction = await audit_logs.findAll({
                attributes: [
                    'action',
                    [audit_logs.sequelize.fn('COUNT', audit_logs.sequelize.col('id')), 'count']
                ],
                group: ['action'],
                raw: true
            });

            // Get oldest and newest logs
            const oldestLog = await audit_logs.findOne({
                order: [['created_at', 'ASC']],
                attributes: ['created_at']
            });

            const newestLog = await audit_logs.findOne({
                order: [['created_at', 'DESC']],
                attributes: ['created_at']
            });

            // Get logs older than 30 days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const oldLogsCount = await audit_logs.count({
                where: {
                    created_at: {
                        [Op.lt]: thirtyDaysAgo
                    }
                }
            });

            return {
                totalCount,
                byObjectType,
                byAction,
                oldestLog: oldestLog?.created_at,
                newestLog: newestLog?.created_at,
                oldLogsCount,
                thirtyDaysAgo: thirtyDaysAgo.toISOString()
            };
        } catch (error) {
            console.error('Error getting log stats:', error);
            throw error;
        }
    }
}

module.exports = AuditService;

