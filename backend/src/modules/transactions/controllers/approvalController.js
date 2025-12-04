exports.requestApproval = async (req, res) => {
    try {
        const { approvals } = req.models;
        const row = await approvals.create({
            transaction_id: req.body.transaction_id,
            approver_user_id: req.body.approver_user_id,
            status: 'pending',
            note: req.body.note || null
        });

        // Send notification to approver
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.createNotification(
            req.body.approver_user_id,
            'info',
            'Yêu cầu duyệt mới',
            `Có yêu cầu duyệt mới cho giao dịch #${req.body.transaction_id}`,
            {
                approval_id: row.id,
                transaction_id: req.body.transaction_id,
                requester_id: req.user.id
            }
        );

        return res.json({ success: true, data: row });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tạo yêu cầu duyệt' });
    }
};

exports.approve = async (req, res) => {
    try {
        const { approvals, transactions } = req.models;

        // Get approval info before update
        const approval = await approvals.findByPk(req.params.id);

        await approvals.update({ status: 'approved' }, { where: { id: req.params.id } });

        // Send notification about approval
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.createNotification(
            approval.requester_user_id || req.user.id,
            'success',
            'Yêu cầu duyệt đã được phê duyệt',
            `Yêu cầu duyệt cho giao dịch #${approval.transaction_id} đã được phê duyệt`,
            {
                approval_id: req.params.id,
                transaction_id: approval.transaction_id,
                approver_id: req.user.id
            }
        );

        // Optionally reconcile transaction upon approval
        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi phê duyệt' });
    }
};

exports.reject = async (req, res) => {
    try {
        const { approvals } = req.models;

        // Get approval info before update
        const approval = await approvals.findByPk(req.params.id);

        await approvals.update({ status: 'rejected', note: req.body.note || null }, { where: { id: req.params.id } });

        // Send notification about rejection
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.createNotification(
            approval.requester_user_id || req.user.id,
            'error',
            'Yêu cầu duyệt bị từ chối',
            `Yêu cầu duyệt cho giao dịch #${approval.transaction_id} đã bị từ chối`,
            {
                approval_id: req.params.id,
                transaction_id: approval.transaction_id,
                approver_id: req.user.id,
                rejection_note: req.body.note
            }
        );

        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi từ chối' });
    }
};


