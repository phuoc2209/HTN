module.exports = (models) => {
    const LeaveRequest = models.LeaveRequest || models.leave_requests;
    const LeaveType = models.LeaveType || models.leave_types;
    const User = models.User || models.users;

    const isPrivileged = (user) => {
        if (!user?.role) return false;
        const roles = Array.isArray(user.role) ? user.role : [user.role];
        return roles.some((r) => ['admin', 'hr', 'manager'].includes(r));
    };

    const calculateRequestedDays = (startDate, endDate) => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (Number.isNaN(start) || Number.isNaN(end)) return 1;
        const diff = (end - start) / (1000 * 3600 * 24) + 1;
        return diff > 0 ? diff : 1;
    };

    const list = async (req, res) => {
        try {
            const whereClause = {};
            if (!isPrivileged(req.user)) {
                whereClause.userId = req.user?.id;
            } else if (req.query.userId) {
                whereClause.userId = req.query.userId;
            }

            if (req.query.status) {
                whereClause.status = req.query.status;
            }

            const leaveRequests = await LeaveRequest.findAll({
                where: whereClause,
                include: [
                    {
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name', 'email', 'employee_code']
                    },
                    {
                        model: LeaveType,
                        as: 'leaveType',
                        attributes: ['type', 'name', 'maxDays']
                    },
                    {
                        model: User,
                        as: 'approver',
                        attributes: ['id', 'name']
                    }
                ],
                order: [['created_at', 'DESC']]
            });
            return res.json(leaveRequests);
        } catch (error) {
            console.error('Error fetching leave requests:', error);
            return res.json([]);
        }
    };

    const create = async (req, res, next) => {
        try {
            const payload = {
                ...req.body,
                userId: req.user?.id || req.body.userId
            };

            payload.daysRequested = payload.daysRequested || calculateRequestedDays(payload.startDate, payload.endDate);

            const leaveRequest = await LeaveRequest.create(payload);
            const created = await LeaveRequest.findByPk(leaveRequest.id, {
                include: [{
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email']
                },
                {
                    model: LeaveType,
                    as: 'leaveType',
                    attributes: ['type', 'name']
                }]
            });

            return res.status(201).json(created);
        } catch (error) {
            console.error('Error creating leave request:', error);
            return next(error);
        }
    };

    const update = async (req, res, next) => {
        try {
            const { id } = req.params;
            const body = { ...req.body };

            if (body.status && ['approved', 'rejected'].includes(body.status)) {
                if (!isPrivileged(req.user)) {
                    return res.status(403).json({ message: 'Không có quyền cập nhật trạng thái' });
                }

                body.approverId = req.user.id;
                body.approvedAt = new Date();

                if (body.status === 'rejected' && !body.rejectionReason) {
                    return res.status(400).json({ message: 'Vui lòng nhập lý do từ chối' });
                }
            }

            const [updated] = await LeaveRequest.update(body, { where: { id } });
            if (!updated) {
                return res.status(404).json({ message: 'Không tìm thấy đơn nghỉ' });
            }

            const leaveRequest = await LeaveRequest.findByPk(id, {
                include: [{
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email', 'employee_code']
                },
                {
                    model: LeaveType,
                    as: 'leaveType',
                    attributes: ['type', 'name']
                }]
            });

            return res.json(leaveRequest);
        } catch (error) {
            return next(error);
        }
    };

    const approve = async (req, res, next) => {
        req.body.status = 'approved';
        req.body.rejectionReason = null;
        return update(req, res, next);
    };

    const reject = async (req, res, next) => {
        req.body.status = 'rejected';
        return update(req, res, next);
    };

    const getLeaveTypes = async (req, res, next) => {
        try {
            const leaveTypes = await LeaveType.findAll({ order: [['id', 'ASC']] });
            return res.json(leaveTypes);
        } catch (error) {
            console.error('Error fetching leave types:', error);
            return next(error);
        }
    };

    const getBalances = async (req, res, next) => {
        try {
            const userId = req.query.userId || req.user?.id;
            const leaveTypes = await LeaveType.findAll();
            const approvedLeaves = await LeaveRequest.findAll({
                where: { userId, status: 'approved' }
            });

            const balances = leaveTypes.map((type) => {
                const used = approvedLeaves
                    .filter((leave) => leave.type === type.type)
                    .reduce((sum, leave) => sum + (parseFloat(leave.daysRequested) || 0), 0);
                return {
                    type: type.type,
                    name: type.name,
                    maxDays: type.maxDays,
                    usedDays: used,
                    remainingDays: Math.max(0, (type.maxDays || 0) - used)
                };
            });

            return res.json(balances);
        } catch (error) {
            return next(error);
        }
    };

    return { list, create, update, approve, reject, getLeaveTypes, getBalances };
};















