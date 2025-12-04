const { Op } = require('sequelize');

module.exports = (models) => {
    const Ticket = models.Ticket || models.tickets;
    const TicketCategory = models.TicketCategory || models.ticket_categories;
    const TicketActivity = models.TicketActivity || models.ticket_activities;
    const TicketAttachment = models.TicketAttachment || models.ticket_attachments;
    const User = models.User || models.users;
    const ITTeam = models.ITTeam || models.it_teams;

    // Generate ticket number: IT-YYYYMMDD-XXX
    const generateTicketNumber = async () => {
        const today = new Date();
        const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
        const prefix = `IT-${dateStr}-`;

        const lastTicket = await Ticket.findOne({
            where: {
                ticket_number: {
                    [Op.like]: `${prefix}%`
                }
            },
            order: [['ticket_number', 'DESC']]
        });

        let sequence = 1;
        if (lastTicket) {
            const lastSeq = parseInt(lastTicket.ticket_number.split('-')[2]);
            sequence = lastSeq + 1;
        }

        return `${prefix}${sequence.toString().padStart(3, '0')}`;
    };

    // Calculate SLA deadline
    const calculateSLADeadline = async (categoryId) => {
        const category = await TicketCategory.findByPk(categoryId);
        if (!category) return null;

        const now = new Date();
        const deadline = new Date(now.getTime() + (category.sla_hours * 60 * 60 * 1000));
        return deadline;
    };

    // List tickets with filters
    const listTickets = async (req, res, next) => {
        try {
            const { status, priority, category_id, assigned_to, requester_id, search, page = 1, limit = 20 } = req.query;
            const where = {};

            // Permission check: employees only see their own tickets
            const userRole = Array.isArray(req.user?.role) ? req.user.role : [req.user?.role];
            const isEmployee = userRole.includes('employee') && !userRole.includes('admin') && !userRole.includes('technician');

            if (isEmployee) {
                where.requester_id = req.user.id;
            }

            // Filters
            if (status) where.status = status;
            if (priority) where.priority = priority;
            if (category_id) where.category_id = category_id;
            if (assigned_to) where.assigned_to = assigned_to;
            if (requester_id && !isEmployee) where.requester_id = requester_id;

            if (search) {
                where[Op.or] = [
                    { ticket_number: { [Op.like]: `%${search}%` } },
                    { title: { [Op.like]: `%${search}%` } },
                    { description: { [Op.like]: `%${search}%` } }
                ];
            }

            const offset = (page - 1) * limit;
            const { count, rows } = await Ticket.findAndCountAll({
                where,
                include: [
                    { model: TicketCategory, as: 'category', attributes: ['id', 'name', 'sla_hours'] },
                    { model: User, as: 'requester', attributes: ['id', 'name', 'email'] },
                    { model: User, as: 'assignedUser', attributes: ['id', 'name', 'email'] },
                    { model: ITTeam, as: 'assignedTeam', attributes: ['id', 'team_name'] }
                ],
                order: [['created_at', 'DESC']],
                limit: parseInt(limit),
                offset
            });

            res.json({
                tickets: rows,
                total: count,
                page: parseInt(page),
                totalPages: Math.ceil(count / limit)
            });
        } catch (error) {
            next(error);
        }
    };

    // Get ticket detail
    const getTicket = async (req, res, next) => {
        try {
            const { id } = req.params;
            const ticket = await Ticket.findByPk(id, {
                include: [
                    { model: TicketCategory, as: 'category' },
                    { model: User, as: 'requester', attributes: ['id', 'name', 'email', 'phone'] },
                    { model: User, as: 'assignedUser', attributes: ['id', 'name', 'email'] },
                    { model: ITTeam, as: 'assignedTeam' },
                    {
                        model: TicketActivity,
                        as: 'activities',
                        include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
                        order: [['created_at', 'DESC']]
                    },
                    {
                        model: TicketAttachment,
                        as: 'attachments',
                        include: [{ model: User, as: 'uploader', attributes: ['id', 'name'] }]
                    }
                ]
            });

            if (!ticket) {
                return res.status(404).json({ message: 'Ticket không tồn tại' });
            }

            // Permission check
            const userRole = Array.isArray(req.user?.role) ? req.user.role : [req.user?.role];
            const isEmployee = userRole.includes('employee') && !userRole.includes('admin') && !userRole.includes('technician');

            if (isEmployee && ticket.requester_id !== req.user.id) {
                return res.status(403).json({ message: 'Bạn không có quyền xem ticket này' });
            }

            res.json(ticket);
        } catch (error) {
            next(error);
        }
    };

    // Create ticket
    const createTicket = async (req, res, next) => {
        try {
            const { title, description, category_id, priority, type } = req.body;

            const ticket_number = await generateTicketNumber();
            const sla_deadline = await calculateSLADeadline(category_id);

            const ticket = await Ticket.create({
                ticket_number,
                title,
                description,
                category_id,
                priority: priority || 'normal',
                type: type || 'incident',
                status: 'new',
                requester_id: req.user.id,
                sla_deadline
            });

            // Create activity log
            await TicketActivity.create({
                ticket_id: ticket.id,
                user_id: req.user.id,
                action_type: 'created',
                notes: 'Ticket được tạo'
            });

            // Fetch full ticket with relations
            const fullTicket = await Ticket.findByPk(ticket.id, {
                include: [
                    { model: TicketCategory, as: 'category' },
                    { model: User, as: 'requester', attributes: ['id', 'name', 'email'] }
                ]
            });

            res.status(201).json(fullTicket);
        } catch (error) {
            next(error);
        }
    };

    // Update ticket
    const updateTicket = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { title, description, priority, category_id } = req.body;

            const ticket = await Ticket.findByPk(id);
            if (!ticket) {
                return res.status(404).json({ message: 'Ticket không tồn tại' });
            }

            // Permission check
            const userRole = Array.isArray(req.user?.role) ? req.user.role : [req.user?.role];
            const canEdit = userRole.includes('admin') || userRole.includes('technician') || ticket.requester_id === req.user.id;

            if (!canEdit) {
                return res.status(403).json({ message: 'Bạn không có quyền chỉnh sửa ticket này' });
            }

            await ticket.update({ title, description, priority, category_id });

            // Log activity
            await TicketActivity.create({
                ticket_id: ticket.id,
                user_id: req.user.id,
                action_type: 'commented',
                notes: 'Ticket được cập nhật'
            });

            res.json(ticket);
        } catch (error) {
            next(error);
        }
    };

    // Assign ticket
    const assignTicket = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { assigned_to, assigned_team_id } = req.body;

            const ticket = await Ticket.findByPk(id);
            if (!ticket) {
                return res.status(404).json({ message: 'Ticket không tồn tại' });
            }

            const oldAssignee = ticket.assigned_to;
            await ticket.update({
                assigned_to,
                assigned_team_id,
                assigned_at: new Date(),
                status: 'assigned'
            });

            // Log activity
            await TicketActivity.create({
                ticket_id: ticket.id,
                user_id: req.user.id,
                action_type: 'assigned',
                old_value: oldAssignee ? oldAssignee.toString() : null,
                new_value: assigned_to ? assigned_to.toString() : null,
                notes: 'Ticket được phân công'
            });

            res.json(ticket);
        } catch (error) {
            next(error);
        }
    };

    // Update status
    const updateStatus = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { status, notes, resolution_notes } = req.body;

            const ticket = await Ticket.findByPk(id);
            if (!ticket) {
                return res.status(404).json({ message: 'Ticket không tồn tại' });
            }

            const oldStatus = ticket.status;
            const updateData = { status };

            if (status === 'in_progress' && !ticket.started_at) {
                updateData.started_at = new Date();
            }
            if (status === 'resolved') {
                updateData.resolved_at = new Date();
                if (resolution_notes) {
                    updateData.resolution_notes = resolution_notes;
                }
            }
            if (status === 'closed') {
                updateData.closed_at = new Date();
            }

            await ticket.update(updateData);

            // Log activity
            await TicketActivity.create({
                ticket_id: ticket.id,
                user_id: req.user.id,
                action_type: 'status_changed',
                old_value: oldStatus,
                new_value: status,
                notes: notes || `Trạng thái thay đổi từ ${oldStatus} sang ${status}`
            });

            res.json(ticket);
        } catch (error) {
            next(error);
        }
    };

    // Add comment/activity
    const addActivity = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { notes } = req.body;

            const ticket = await Ticket.findByPk(id);
            if (!ticket) {
                return res.status(404).json({ message: 'Ticket không tồn tại' });
            }

            const activity = await TicketActivity.create({
                ticket_id: ticket.id,
                user_id: req.user.id,
                action_type: 'commented',
                notes
            });

            const fullActivity = await TicketActivity.findByPk(activity.id, {
                include: [{ model: User, as: 'user', attributes: ['id', 'name'] }]
            });

            res.status(201).json(fullActivity);
        } catch (error) {
            next(error);
        }
    };

    // Close ticket
    const closeTicket = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { resolution_notes, requester_feedback } = req.body;

            const ticket = await Ticket.findByPk(id);
            if (!ticket) {
                return res.status(404).json({ message: 'Ticket không tồn tại' });
            }

            await ticket.update({
                status: 'closed',
                closed_at: new Date(),
                resolution_notes,
                requester_feedback
            });

            // Log activity
            await TicketActivity.create({
                ticket_id: ticket.id,
                user_id: req.user.id,
                action_type: 'closed',
                notes: 'Ticket đã được đóng'
            });

            res.json(ticket);
        } catch (error) {
            next(error);
        }
    };

    // Reopen ticket
    const reopenTicket = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { notes } = req.body;

            const ticket = await Ticket.findByPk(id);
            if (!ticket) {
                return res.status(404).json({ message: 'Ticket không tồn tại' });
            }

            await ticket.update({
                status: 'reopened',
                closed_at: null
            });

            // Log activity
            await TicketActivity.create({
                ticket_id: ticket.id,
                user_id: req.user.id,
                action_type: 'reopened',
                notes: notes || 'Ticket được mở lại'
            });

            res.json(ticket);
        } catch (error) {
            next(error);
        }
    };

    return {
        listTickets,
        getTicket,
        createTicket,
        updateTicket,
        assignTicket,
        updateStatus,
        addActivity,
        closeTicket,
        reopenTicket
    };
};
