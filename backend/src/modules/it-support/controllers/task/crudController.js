const { Op } = require('sequelize');

module.exports = (models) => {
    const list = async (req, res, next) => {
        try {
            const { status, priority, classify, supporterId, ownerId, confirmationStatus } = req.query;
            const whereClause = {};

            if (status) whereClause.status = status;
            if (priority) whereClause.priority = priority;
            if (classify) whereClause.classify = classify;
            if (supporterId) whereClause.supporterId = supporterId;
            if (ownerId) whereClause.ticketOwnerId = ownerId;
            if (confirmationStatus) whereClause.confirmationStatus = confirmationStatus;

            // If employee, only show their tasks
            if (!req.user?.role?.includes('admin') && !req.user?.role?.includes('it_support_admin')) {
                whereClause.assignedTo = req.user?.id;
            }

            const tickets = await models.tickets.findAll({
                where: whereClause,
                include: [
                    { model: models.users, as: 'owner', attributes: ['id', 'name', 'email'] },
                    { model: models.users, as: 'supporter', attributes: ['id', 'name', 'email'] },
                    { model: models.users, as: 'assignedUser', attributes: ['id', 'name', 'email'] },
                    { model: models.users, as: 'confirmer', attributes: ['id', 'name', 'email'] },
                    { model: models.ticket_categories, as: 'category', attributes: ['id', 'categoryName', 'categoryNameEn'] }
                ],
                order: [['createdDate', 'DESC']]
            });

            return res.json(tickets);
        } catch (error) {
            console.error('List tasks error:', error);
            return res.status(500).json({ message: 'Failed to fetch tasks' });
        }
    };

    const getById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const ticket = await models.tickets.findByPk(id, {
                include: [
                    { model: models.users, as: 'owner', attributes: ['id', 'name', 'email'] },
                    { model: models.users, as: 'supporter', attributes: ['id', 'name', 'email'] },
                    { model: models.users, as: 'assignedUser', attributes: ['id', 'name', 'email'] },
                    { model: models.users, as: 'confirmer', attributes: ['id', 'name', 'email'] },
                    { model: models.users, as: 'assigner', attributes: ['id', 'name'] },
                    { model: models.ticket_categories, as: 'category' },
                    {
                        model: models.ticket_logs,
                        as: 'logs',
                        include: [{ model: models.users, as: 'user', attributes: ['id', 'name', 'email'] }],
                        separate: true,
                        order: [['timestamp', 'DESC']]
                    },
                    {
                        model: models.ticket_attachments,
                        as: 'attachments',
                        include: [{ model: models.users, as: 'uploader', attributes: ['id', 'name'] }],
                        separate: true
                    }
                ]
            });

            if (!ticket) return res.status(404).json({ message: 'Task not found' });
            return res.json(ticket);
        } catch (error) {
            console.error('Get task error:', error);
            next(error);
        }
    };

    const create = async (req, res, next) => {
        try {
            // Generate ticket code
            if (!req.body.ticketCode) {
                const year = new Date().getFullYear();
                const month = String(new Date().getMonth() + 1).padStart(2, '0');
                const count = await models.tickets.count({
                    where: {
                        createdDate: {
                            [Op.between]: [
                                new Date(`${year}-${month}-01`),
                                new Date(`${year}-${month}-31`)
                            ]
                        }
                    }
                });
                req.body.ticketCode = `TK${year}${month}${String(count + 1).padStart(4, '0')}`;
            }

            req.body.ticketOwnerId = req.user?.id || req.body.ticketOwnerId;
            req.body.createdDate = new Date();
            req.body.createdBy = req.user?.id;
            req.body.lastUpdatedBy = req.user?.id;

            if (req.body.assignedTo) {
                req.body.status = 'assigned';
                req.body.confirmationStatus = 'pending';
                req.body.assignedAt = new Date();
                req.body.assignedBy = req.user?.id;
                req.body.supporterId = req.body.assignedTo;
            } else {
                req.body.status = 'new';
            }

            const ticket = await models.tickets.create(req.body);

            await models.ticket_logs.create({
                ticketId: ticket.id,
                userId: req.user?.id,
                action: 'CREATE',
                message: 'Task created',
                timestamp: new Date()
            });

            if (req.body.assignedTo) {
                await models.ticket_logs.create({
                    ticketId: ticket.id,
                    userId: req.user?.id,
                    action: 'ASSIGN',
                    message: `Assigned to ${req.body.assignedTo}`,
                    timestamp: new Date()
                });
            }

            const created = await models.tickets.findByPk(ticket.id, {
                include: [
                    { model: models.users, as: 'owner' },
                    { model: models.users, as: 'assignedUser' },
                    { model: models.ticket_categories, as: 'category' }
                ]
            });

            return res.status(201).json(created);
        } catch (error) {
            console.error('Create task error:', error);
            next(error);
        }
    };

    const update = async (req, res, next) => {
        try {
            const { id } = req.params;
            req.body.lastUpdatedBy = req.user?.id;

            const [updated] = await models.tickets.update(req.body, { where: { id } });

            if (updated) {
                await models.ticket_logs.create({
                    ticketId: id,
                    userId: req.user?.id,
                    action: 'UPDATE',
                    message: 'Task updated',
                    timestamp: new Date()
                });

                const ticket = await models.tickets.findByPk(id, {
                    include: [
                        { model: models.users, as: 'owner' },
                        { model: models.users, as: 'assignedUser' },
                        { model: models.ticket_categories, as: 'category' }
                    ]
                });

                return res.json(ticket);
            }
            return res.status(404).json({ message: 'Task not found' });
        } catch (error) {
            console.error('Update task error:', error);
            next(error);
        }
    };

    const deleteTask = async (req, res, next) => {
        try {
            const { id } = req.params;
            const deleted = await models.tickets.destroy({ where: { id } });

            if (deleted) {
                return res.json({ message: 'Task deleted successfully' });
            }
            return res.status(404).json({ message: 'Task not found' });
        } catch (error) {
            console.error('Delete task error:', error);
            next(error);
        }
    };

    return { list, getById, create, update, delete: deleteTask };
};
