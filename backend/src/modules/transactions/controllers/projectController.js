const { Op } = require('sequelize');

exports.list = async (req, res) => {
    try {
        const { projects, partners, users } = req.models;
        const { Op } = require('sequelize');
        const where = {};

        if (req.query.status) where.status = req.query.status;
        if (req.query.pm_user_id === 'null') {
            where.pm_user_id = null;
        } else if (req.query.pm_user_id) {
            where.pm_user_id = req.query.pm_user_id;
        }

        // Search functionality
        if (req.query.search) {
            const searchTerm = req.query.search;
            where[Op.or] = [
                { name: { [Op.like]: `%${searchTerm}%` } },
                { code: { [Op.like]: `%${searchTerm}%` } }
            ];
        }

        // Date filter
        if (req.query.start_date) {
            where.start_date = { [Op.gte]: new Date(req.query.start_date) };
        }
        if (req.query.end_date) {
            where.end_date = { [Op.lte]: new Date(req.query.end_date) };
        }

        // Budget filter
        if (req.query.min_budget) {
            where.budget_amount = { [Op.gte]: parseFloat(req.query.min_budget) };
        }
        if (req.query.max_budget) {
            where.budget_amount = {
                ...where.budget_amount,
                [Op.lte]: parseFloat(req.query.max_budget)
            };
        }

        // Partner role filtering - only show projects related to their partner
        if (req.partnerFilter && req.partnerFilter.partner_id) {
            // For now, we'll filter by project name containing partner name
            // This is a simple implementation - in production you'd want a proper relationship
            const partner = await partners.findByPk(req.partnerFilter.partner_id);
            if (partner) {
                where.name = { [Op.like]: `%${partner.name}%` };
            }
        }

        const rows = await projects.findAll({
            where,
            include: [
                {
                    model: users,
                    as: 'pmUser',
                    attributes: ['id', 'name', 'email'],
                    required: false
                }
            ],
            order: [['created_at', 'DESC']]
        });

        // Add pm_user_name to each project
        const projectsWithPM = rows.map(project => {
            const projectData = project.toJSON();
            projectData.pm_user_name = projectData.pmUser ? projectData.pmUser.name : null;
            return projectData;
        });

        return res.json({ success: true, data: projectsWithPM });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tải danh sách dự án' });
    }
};

exports.create = async (req, res) => {
    try {
        const { projects } = req.models;
        const row = await projects.create(req.body);

        // Send notification about project creation
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.createNotification(
            req.user.id,
            'success',
            'Tạo dự án mới',
            `Đã tạo dự án mới: ${req.body.name}`,
            {
                project_id: row.id,
                project_name: req.body.name,
                project_code: req.body.code,
                pm_user_id: req.body.pm_user_id
            }
        );

        return res.json({ success: true, data: row });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tạo dự án' });
    }
};

exports.update = async (req, res) => {
    try {
        const { projects } = req.models;

        // Get project info before update
        const projectBefore = await projects.findByPk(req.params.id);

        await projects.update(req.body, { where: { id: req.params.id } });

        // Send notification about project update
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);

        // Check if status changed
        if (req.body.status && req.body.status !== projectBefore.status) {
            await notificationService.createNotification(
                req.user.id,
                'warning',
                'Thay đổi trạng thái dự án',
                `Trạng thái dự án ${projectBefore.name} đã thay đổi từ ${projectBefore.status} thành ${req.body.status}`,
                {
                    project_id: req.params.id,
                    project_name: projectBefore.name,
                    old_status: projectBefore.status,
                    new_status: req.body.status
                }
            );
        } else {
            await notificationService.createNotification(
                req.user.id,
                'info',
                'Cập nhật thông tin dự án',
                `Đã cập nhật thông tin dự án: ${projectBefore.name}`,
                { project_id: req.params.id, project_name: projectBefore.name }
            );
        }

        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi cập nhật dự án' });
    }
};

exports.delete = async (req, res) => {
    try {
        const { projects } = req.models;

        // Get project info before deletion
        const projectBefore = await projects.findByPk(req.params.id);

        await projects.destroy({ where: { id: req.params.id }, force: true });

        // Send notification about project deletion
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.createNotification(
            req.user.id,
            'error',
            'Xóa dự án',
            `Đã xóa dự án: ${projectBefore.name}`,
            {
                project_id: req.params.id,
                project_name: projectBefore.name,
                project_code: projectBefore.code
            }
        );

        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi xoá dự án' });
    }
};

exports.getById = async (req, res) => {
    try {
        const { projects, partners, users } = req.models;
        const row = await projects.findByPk(req.params.id);
        if (!row) return res.status(404).json({ success: false, message: 'Không tìm thấy dự án' });
        return res.json({ success: true, data: row });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tải dự án' });
    }
};
