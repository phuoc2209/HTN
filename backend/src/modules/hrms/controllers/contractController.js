const { Op } = require('sequelize');

module.exports = (models) => {
    const Contract = models.employment_contracts || models.EmploymentContract;
    const User = models.users || models.User;
    const ChangeLog = models.employee_change_logs || models.EmployeeChangeLog;

    const isPrivileged = (req) => {
        const roles = Array.isArray(req.user?.role) ? req.user.role : [req.user?.role];
        return roles.some((role) => ['admin', 'hr', 'manager'].includes(role));
    };

    const serialize = (payload) => (payload && typeof payload.toJSON === 'function' ? payload.toJSON() : payload);

    const logChange = async (userId, changedBy, changeType, previousData, newData, note) => {
        if (!ChangeLog) return;
        await ChangeLog.create({
            user_id: userId,
            changed_by: changedBy,
            change_type: changeType,
            previous_data: serialize(previousData),
            new_data: serialize(newData),
            note
        });
    };

    const listContracts = async (req, res, next) => {
        try {
            const where = {};
            const { status, contractType, userId } = req.query;

            if (!isPrivileged(req)) {
                where.user_id = req.user?.id;
            } else if (userId) {
                where.user_id = userId;
            }

            if (status) where.status = status;
            if (contractType) where.contract_type = contractType;

            const contracts = await Contract.findAll({
                where,
                include: [{
                    model: User,
                    as: 'employee',
                    attributes: ['id', 'name', 'email', 'employee_code', 'department_id']
                }],
                order: [['updated_at', 'DESC']]
            });

            return res.json(contracts);
        } catch (error) {
            return next(error);
        }
    };

    const resolveStatus = (startDate, endDate, status) => {
        if (status) return status;
        const today = new Date();
        const start = new Date(startDate);
        const end = endDate ? new Date(endDate) : null;

        if (end && end < today) return 'expired';
        if (start > today) return 'draft';
        return 'active';
    };

    const createContractForEmployee = async (req, res, next) => {
        try {
            const userId = req.params.id || req.body.userId;
            const payload = req.body;

            const lastContract = await Contract.findOne({
                where: { user_id: userId },
                order: [['version', 'DESC']]
            });

            const contract = await Contract.create({
                user_id: userId,
                contract_code: payload.contract_code,
                contract_type: payload.contract_type,
                start_date: payload.start_date,
                end_date: payload.end_date,
                base_salary: payload.base_salary,
                allowances: payload.allowances,
                status: resolveStatus(payload.start_date, payload.end_date, payload.status),
                version: (lastContract?.version || 0) + 1,
                attachment_url: payload.attachment_url,
                note: payload.note,
                created_by: req.user?.id,
                previous_contract_id: lastContract?.id || null
            });

            await logChange(
                userId,
                req.user?.id,
                'contract',
                lastContract,
                contract,
                payload.note || 'Tạo hợp đồng mới'
            );

            return res.status(201).json(contract);
        } catch (error) {
            return next(error);
        }
    };

    const updateContract = async (req, res, next) => {
        try {
            const { id } = req.params;
            const contract = await Contract.findByPk(id);
            if (!contract) {
                return res.status(404).json({ message: 'Không tìm thấy hợp đồng' });
            }

            const previous = contract.toJSON();
            const payload = {
                ...req.body,
                status: resolveStatus(req.body.start_date || contract.start_date, req.body.end_date || contract.end_date, req.body.status)
            };

            await contract.update(payload);
            await logChange(contract.user_id, req.user?.id, 'contract', previous, contract, 'Cập nhật hợp đồng');

            return res.json(contract);
        } catch (error) {
            return next(error);
        }
    };

    const renewContract = async (req, res, next) => {
        try {
            const { id } = req.params;
            // Support both snake_case and camelCase
            const startDate = req.body.start_date || req.body.startDate;
            const endDate = req.body.end_date || req.body.endDate;
            const baseSalary = req.body.base_salary || req.body.baseSalary;
            const allowances = req.body.allowances;
            const note = req.body.note;

            if (!startDate || !endDate) {
                return res.status(400).json({
                    success: false,
                    message: 'Ngày bắt đầu và ngày kết thúc là bắt buộc'
                });
            }

            const currentContract = await Contract.findByPk(id);
            if (!currentContract) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy hợp đồng để gia hạn'
                });
            }

            const newContract = await Contract.create({
                user_id: currentContract.user_id,
                contract_type: currentContract.contract_type,
                start_date: startDate,
                end_date: endDate,
                base_salary: baseSalary ?? currentContract.base_salary,
                allowances: allowances ?? currentContract.allowances,
                status: resolveStatus(startDate, endDate),
                version: currentContract.version + 1,
                note: note || 'Gia hạn hợp đồng',
                created_by: req.user?.id,
                previous_contract_id: currentContract.id
            });

            await currentContract.update({ status: 'expired' });
            await logChange(currentContract.user_id, req.user?.id, 'contract', currentContract, newContract, note);

            return res.status(201).json({ success: true, data: newContract });
        } catch (error) {
            console.error('Error renewing contract:', error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi gia hạn hợp đồng',
                error: error.message
            });
        }
    };

    const getContractHistory = async (req, res, next) => {
        try {
            const { id } = req.params;

            if (!isPrivileged(req) && req.user?.id !== parseInt(id, 10)) {
                return res.status(403).json({ message: 'Không có quyền xem lịch sử hợp đồng của nhân viên khác' });
            }

            const contracts = await Contract.findAll({
                where: { user_id: id },
                order: [['version', 'DESC']]
            });

            return res.json(contracts);
        } catch (error) {
            return next(error);
        }
    };

    const listExpiringContracts = async (req, res, next) => {
        try {
            const daysAhead = parseInt(req.query.daysAhead, 10) || 30;
            const today = new Date();
            const future = new Date();
            future.setDate(today.getDate() + daysAhead);

            const contracts = await Contract.findAll({
                where: {
                    end_date: {
                        [Op.between]: [
                            today.toISOString().split('T')[0],
                            future.toISOString().split('T')[0]
                        ]
                    },
                    status: { [Op.ne]: 'cancelled' }
                },
                include: [{
                    model: User,
                    as: 'employee',
                    attributes: ['id', 'name', 'email', 'employee_code']
                }],
                order: [['end_date', 'ASC']]
            });

            return res.json(contracts);
        } catch (error) {
            return next(error);
        }
    };

    const deleteContract = async (req, res, next) => {
        try {
            const { id } = req.params;
            const contract = await Contract.findByPk(id);

            if (!contract) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy hợp đồng' });
            }

            await contract.destroy();
            res.json({ success: true, message: 'Đã xóa hợp đồng thành công' });
        } catch (error) {
            return next(error);
        }
    };

    return {
        listContracts,
        createContractForEmployee,
        updateContract,
        renewContract,
        getContractHistory,
        listExpiringContracts,
        deleteContract
    };
};

