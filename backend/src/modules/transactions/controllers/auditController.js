const AuditService = require('../services/auditService');

exports.getAuditLogs = async (req, res) => {
    try {
        console.log('Getting audit logs with query:', req.query);
        console.log('User:', req.user);

        const auditService = new AuditService(req.models);
        const filters = {
            objectType: req.query.object_type,
            objectId: req.query.object_id ? parseInt(req.query.object_id) : undefined,
            action: req.query.action,
            userId: req.query.user_id ? parseInt(req.query.user_id) : undefined,
            fromDate: req.query.from_date,
            toDate: req.query.to_date,
            limit: req.query.limit ? parseInt(req.query.limit) : 100
        };

        // Remove undefined values
        Object.keys(filters).forEach(key => {
            if (filters[key] === undefined) {
                delete filters[key];
            }
        });

        console.log('Filters:', filters);

        // Validate date formats
        if (filters.fromDate && isNaN(new Date(filters.fromDate).getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid from_date format'
            });
        }

        if (filters.toDate && isNaN(new Date(filters.toDate).getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid to_date format'
            });
        }

        const logs = await auditService.getAuditLogs(filters);
        console.log('Found logs:', logs.length);

        return res.json({
            success: true,
            data: logs
        });
    } catch (error) {
        console.error('Error getting audit logs:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi lấy nhật ký audit: ' + error.message
        });
    }
};

exports.getTransactionHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const auditService = new AuditService(req.models);

        const history = await auditService.getTransactionHistory(id);

        return res.json({
            success: true,
            data: history
        });
    } catch (error) {
        console.error('Error getting transaction history:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi lấy lịch sử giao dịch'
        });
    }
};

exports.getProjectHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const auditService = new AuditService(req.models);

        const history = await auditService.getProjectHistory(id);

        return res.json({
            success: true,
            data: history
        });
    } catch (error) {
        console.error('Error getting project history:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi lấy lịch sử dự án'
        });
    }
};

exports.cleanupOldLogs = async (req, res) => {
    try {
        console.log('Starting audit logs cleanup...');
        const { daysToKeep = 30, objectType, action } = req.body;

        const auditService = new AuditService(req.models);

        // Calculate cutoff date
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

        console.log(`Cleaning up logs older than ${daysToKeep} days (before ${cutoffDate.toISOString()})`);

        const result = await auditService.cleanupOldLogs({
            cutoffDate,
            objectType,
            action
        });

        console.log(`Cleanup completed. Deleted ${result.deletedCount} logs.`);

        return res.json({
            success: true,
            message: `Đã xóa ${result.deletedCount} nhật ký cũ`,
            data: {
                deletedCount: result.deletedCount,
                cutoffDate: cutoffDate.toISOString(),
                daysToKeep
            }
        });
    } catch (error) {
        console.error('Error cleaning up audit logs:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi xóa nhật ký cũ: ' + error.message
        });
    }
};

exports.getLogStats = async (req, res) => {
    try {
        const auditService = new AuditService(req.models);
        const stats = await auditService.getLogStats();

        return res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('Error getting log stats:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi lấy thống kê nhật ký: ' + error.message
        });
    }
};