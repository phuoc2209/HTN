const { Op } = require('sequelize');

exports.list = async (req, res) => {
    try {
        const { partners } = req.models;
        const where = {};
        if (req.query.type) where.type = req.query.type;
        if (req.query.search) {
            where[Op.or] = [
                { name: { [Op.like]: `%${req.query.search}%` } },
                { tax_code: { [Op.like]: `%${req.query.search}%` } }
            ];
        }

        const rows = await partners.findAll({
            where,
            order: [['name', 'ASC']]
        });
        return res.json({ success: true, data: rows });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tải danh sách đối tác' });
    }
};

exports.create = async (req, res) => {
    try {
        const { partners } = req.models;
        const row = await partners.create(req.body);

        // Send notification about partner creation
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.createNotification(
            req.user.id,
            'success',
            'Tạo đối tác mới',
            `Đã tạo đối tác mới: ${req.body.name}`,
            {
                partner_id: row.id,
                partner_name: req.body.name,
                partner_type: req.body.type,
                tax_code: req.body.tax_code
            }
        );

        return res.json({ success: true, data: row });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tạo đối tác' });
    }
};

exports.update = async (req, res) => {
    try {
        const { partners } = req.models;

        // Get partner info before update
        const partnerBefore = await partners.findByPk(req.params.id);

        await partners.update(req.body, { where: { id: req.params.id } });

        // Send notification about partner update
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.createNotification(
            req.user.id,
            'info',
            'Cập nhật thông tin đối tác',
            `Đã cập nhật thông tin đối tác: ${partnerBefore.name}`,
            {
                partner_id: req.params.id,
                partner_name: partnerBefore.name,
                partner_type: partnerBefore.type
            }
        );

        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi cập nhật đối tác' });
    }
};

exports.delete = async (req, res) => {
    try {
        const { partners } = req.models;

        // Get partner info before deletion
        const partnerBefore = await partners.findByPk(req.params.id);

        await partners.destroy({ where: { id: req.params.id }, force: true });

        // Send notification about partner deletion
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.createNotification(
            req.user.id,
            'error',
            'Xóa đối tác',
            `Đã xóa đối tác: ${partnerBefore.name}`,
            {
                partner_id: req.params.id,
                partner_name: partnerBefore.name,
                partner_type: partnerBefore.type,
                tax_code: partnerBefore.tax_code
            }
        );

        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi xoá đối tác' });
    }
};
