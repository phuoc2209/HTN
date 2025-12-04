const { Op } = require('sequelize');

module.exports = (models) => {
    const listSalaryAdjustments = async (req, res, next) => {
        try {
            const { userId } = req.query;
            const where = {};
            if (userId) where.userId = userId;

            const adjustments = await models.salary_adjustments.findAll({
                where,
                include: [
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email', 'employee_code'] },
                    { model: models.users, as: 'approver', attributes: ['id', 'name'], required: false }
                ],
                order: [['effectiveDate', 'DESC']]
            });
            return res.json(adjustments);
        } catch (e) {
            next(e);
        }
    };

    const createSalaryAdjustment = async (req, res, next) => {
        try {
            const { userId, adjustmentType, oldSalary, newSalary, effectiveDate, reason, notes } = req.body;

            if (!userId || !adjustmentType || oldSalary === undefined || newSalary === undefined || !effectiveDate) {
                return res.status(400).json({ message: 'Missing required fields' });
            }

            const adjustmentAmount = parseFloat(newSalary) - parseFloat(oldSalary);
            const adjustmentPercentage = ((adjustmentAmount / parseFloat(oldSalary)) * 100).toFixed(2);

            const adjustment = await models.salary_adjustments.create({
                userId,
                adjustmentType,
                oldSalary: parseFloat(oldSalary),
                newSalary: parseFloat(newSalary),
                adjustmentAmount,
                adjustmentPercentage: parseFloat(adjustmentPercentage),
                effectiveDate,
                reason,
                notes
            });

            const adjustmentWithRelations = await models.salary_adjustments.findByPk(adjustment.id, {
                include: [
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email', 'employee_code'] }
                ]
            });

            return res.status(201).json(adjustmentWithRelations);
        } catch (e) {
            next(e);
        }
    };

    const updateSalaryAdjustment = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { adjustmentType, oldSalary, newSalary, effectiveDate, reason, notes } = req.body;

            const adjustment = await models.salary_adjustments.findByPk(id);
            if (!adjustment) {
                return res.status(404).json({ message: 'Salary adjustment not found' });
            }

            const updateData = {};
            if (adjustmentType) updateData.adjustmentType = adjustmentType;
            if (oldSalary !== undefined) updateData.oldSalary = parseFloat(oldSalary);
            if (newSalary !== undefined) updateData.newSalary = parseFloat(newSalary);
            if (effectiveDate) updateData.effectiveDate = effectiveDate;
            if (reason !== undefined) updateData.reason = reason;
            if (notes !== undefined) updateData.notes = notes;

            if (updateData.oldSalary !== undefined && updateData.newSalary !== undefined) {
                updateData.adjustmentAmount = parseFloat(updateData.newSalary) - parseFloat(updateData.oldSalary);
                updateData.adjustmentPercentage = ((updateData.adjustmentAmount / parseFloat(updateData.oldSalary)) * 100).toFixed(2);
            } else if (updateData.newSalary !== undefined) {
                updateData.adjustmentAmount = parseFloat(updateData.newSalary) - parseFloat(adjustment.oldSalary);
                updateData.adjustmentPercentage = ((updateData.adjustmentAmount / parseFloat(adjustment.oldSalary)) * 100).toFixed(2);
            }

            await models.salary_adjustments.update(updateData, { where: { id } });

            const updatedAdjustment = await models.salary_adjustments.findByPk(id, {
                include: [
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email', 'employee_code'] },
                    { model: models.users, as: 'approver', attributes: ['id', 'name'], required: false }
                ]
            });

            return res.json(updatedAdjustment);
        } catch (e) {
            next(e);
        }
    };

    const approveSalaryAdjustment = async (req, res, next) => {
        try {
            const { id } = req.params;
            const adjustment = await models.salary_adjustments.findByPk(id);
            if (!adjustment) {
                return res.status(404).json({ message: 'Salary adjustment not found' });
            }

            await models.salary_adjustments.update({
                approvedBy: req.user.id,
                approvedAt: new Date()
            }, { where: { id } });

            // Update user's base salary
            await models.users.update({
                base_salary: adjustment.newSalary
            }, { where: { id: adjustment.userId } });

            const approvedAdjustment = await models.salary_adjustments.findByPk(id, {
                include: [
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email', 'employee_code'] },
                    { model: models.users, as: 'approver', attributes: ['id', 'name'] }
                ]
            });

            return res.json(approvedAdjustment);
        } catch (e) {
            next(e);
        }
    };

    const deleteSalaryAdjustment = async (req, res, next) => {
        try {
            const { id } = req.params;
            const adjustment = await models.salary_adjustments.findByPk(id);

            if (!adjustment) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy điều chỉnh lương' });
            }

            await adjustment.destroy();
            res.json({ success: true, message: 'Đã xóa điều chỉnh lương thành công' });
        } catch (error) {
            return next(error);
        }
    };

    return {
        listSalaryAdjustments,
        createSalaryAdjustment,
        updateSalaryAdjustment,
        approveSalaryAdjustment,
        deleteSalaryAdjustment
    };
};

