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
        try {
            const { id } = req.params;
            const LeaveBalance = models.LeaveBalance || models.leave_balances;

            const leaveRequest = await LeaveRequest.findByPk(id);
            if (!leaveRequest) {
                return res.status(404).json({ message: 'Không tìm thấy yêu cầu nghỉ phép' });
            }

            if (leaveRequest.status !== 'pending') {
                return res.status(400).json({ message: 'Chỉ có thể duyệt yêu cầu đang chờ' });
            }

            // Update request status
            await leaveRequest.update({
                status: 'approved',
                approvedBy: req.user?.id,
                approvedAt: new Date()
            });

            // Deduct from balance
            try {
                const year = new Date(leaveRequest.startDate).getFullYear();
                const balance = await LeaveBalance.findOne({
                    where: {
                        userId: leaveRequest.userId,
                        leaveType: leaveRequest.type,
                        year: year
                    }
                });

                if (balance) {
                    await balance.update({
                        usedDays: parseFloat(balance.usedDays || 0) + parseFloat(leaveRequest.daysRequested || 0)
                    });
                    console.log(`✅ Deducted ${leaveRequest.daysRequested} days from ${leaveRequest.type} balance`);
                }
            } catch (balanceError) {
                console.error('⚠️ Error updating balance:', balanceError);
                // Don't fail the approval if balance update fails
            }

            return res.json(leaveRequest);
        } catch (error) {
            return next(error);
        }
    };

    const reject = async (req, res, next) => {
        req.body.status = 'rejected';
        return update(req, res, next);
    };

    const getLeaveTypes = async (req, res, next) => {
        try {
            const leaveTypes = await LeaveType.findAll({
                order: [['id', 'ASC']]
            }).catch(() => []);

            return res.json(leaveTypes || []);
        } catch (error) {
            console.error('Error fetching leave types:', error);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch leave types',
                error: error.message,
                data: []
            });
        }
    };

    const deleteLeave = async (req, res, next) => {
        try {
            const { id } = req.params;
            const leave = await LeaveRequest.findByPk(id);

            if (!leave) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy đơn nghỉ phép' });
            }

            // Only allow delete if status is pending or draft
            if (leave.status !== 'pending' && leave.status !== 'draft') {
                return res.status(400).json({ success: false, message: 'Chỉ có thể xóa đơn ở trạng thái chờ duyệt hoặc nháp' });
            }

            await leave.destroy();
            res.json({ success: true, message: 'Đã xóa đơn nghỉ phép thành công' });
        } catch (error) {
            return next(error);
        }
    };

    // Get leave balances for a user
    const getBalances = async (req, res, next) => {
        try {
            const LeaveBalance = models.LeaveBalance || models.leave_balances;
            const userId = req.query.userId || req.user?.id;
            const year = req.query.year || new Date().getFullYear();

            if (!userId) {
                return res.status(400).json({ success: false, message: 'Missing userId' });
            }

            // Initialize balances if not exist
            await initializeBalance(userId, year);

            const balances = await LeaveBalance.findAll({
                where: { userId, year },
                order: [['leaveType', 'ASC']]
            });

            return res.json({
                success: true,
                data: balances
            });
        } catch (error) {
            console.error('Error fetching balances:', error);
            return res.status(500).json({
                success: false,
                message: 'Error fetching balances',
                error: error.message
            });
        }
    };

    // Helper: Initialize balance for user if not exists
    const initializeBalance = async (userId, year) => {
        const LeaveBalance = models.LeaveBalance || models.leave_balances;

        const leaveTypes = [
            { type: 'annual', totalDays: 12 },
            { type: 'sick', totalDays: 30 },
            { type: 'personal', totalDays: 5 },
            { type: 'unpaid', totalDays: 999 }
        ];

        for (const lt of leaveTypes) {
            await LeaveBalance.findOrCreate({
                where: { userId, leaveType: lt.type, year },
                defaults: {
                    userId,
                    leaveType: lt.type,
                    year,
                    totalDays: lt.totalDays,
                    usedDays: 0,
                    pendingDays: 0
                }
            });
        }
    };

    return { list, create, update, approve, reject, getLeaveTypes, getBalances, deleteLeave };
};













