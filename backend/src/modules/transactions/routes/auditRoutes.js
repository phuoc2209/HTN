const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../../middlewares/authMiddleware');
const auditController = require('../controllers/auditController');

// Simple test endpoint without filters
router.get('/simple', requireAuth(['admin', 'accountant']), async (req, res) => {
    try {
        const { audit_logs } = req.models;
        const logs = await audit_logs.findAll({
            order: [['created_at', 'DESC']],
            limit: 10
        });

        const formattedLogs = logs.map(log => ({
            id: log.id,
            action: log.action,
            objectType: log.object_type,
            objectId: log.object_id,
            beforeData: log.before_json ? (typeof log.before_json === 'string' ? JSON.parse(log.before_json) : log.before_json) : null,
            afterData: log.after_json ? (typeof log.after_json === 'string' ? JSON.parse(log.after_json) : log.after_json) : null,
            userId: log.user_id,
            createdAt: log.created_at
        }));

        return res.json({
            success: true,
            data: formattedLogs,
            count: formattedLogs.length
        });
    } catch (error) {
        console.error('Simple audit logs error:', error);
        return res.status(500).json({
            success: false,
            message: 'Simple audit logs error: ' + error.message
        });
    }
});

// Test endpoint to check if audit_logs table exists
router.get('/test', requireAuth(['admin', 'accountant']), async (req, res) => {
    try {
        const { audit_logs } = req.models;
        const count = await audit_logs.count();
        return res.json({
            success: true,
            message: 'Audit logs table exists',
            count: count
        });
    } catch (error) {
        console.error('Test audit logs error:', error);
        return res.status(500).json({
            success: false,
            message: 'Audit logs table error: ' + error.message
        });
    }
});

// All audit routes require admin or accountant access
router.get('/', requireAuth(['admin', 'accountant']), auditController.getAuditLogs);
router.get('/transactions/:id', requireAuth(['admin', 'accountant']), auditController.getTransactionHistory);
router.get('/projects/:id', requireAuth(['admin', 'accountant', 'project_manager']), auditController.getProjectHistory);

// Cleanup and stats routes (admin only)
router.post('/cleanup', requireAuth(['admin']), auditController.cleanupOldLogs);
router.get('/stats', requireAuth(['admin', 'accountant']), auditController.getLogStats);

module.exports = router;