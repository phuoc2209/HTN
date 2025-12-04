const { Op } = require('sequelize');

module.exports = (models) => {
    // Get payroll adjustments (penalties & bonuses)
    const getPayrollAdjustments = async (req, res, next) => {
        try {
            const { id } = req.params;

            const payrollRecord = await models.payroll_records.findByPk(id);
            if (!payrollRecord) {
                return res.status(404).json({ message: 'Payroll record not found' });
            }

            // Get disciplinary penalties
            const penalties = await models.disciplinary_actions.findAll({
                where: { payrollRecordId: id },
                attributes: ['id', 'reason', 'penaltyAmount', 'actionDate', 'severity'],
                order: [['actionDate', 'DESC']]
            });

            // Get reward bonuses
            const bonuses = await models.rewards_recognitions.findAll({
                where: { payrollRecordId: id },
                attributes: ['id', 'title', 'monetaryValue', 'awardDate', 'rewardType'],
                order: [['awardDate', 'DESC']]
            });

            const totalPenalties = penalties.reduce((sum, p) => sum + parseFloat(p.penaltyAmount || 0), 0);
            const totalBonuses = bonuses.reduce((sum, b) => sum + parseFloat(b.monetaryValue || 0), 0);

            return res.json({
                penalties: penalties.map(p => ({
                    id: p.id,
                    reason: p.reason,
                    amount: -parseFloat(p.penaltyAmount || 0),
                    date: p.actionDate,
                    severity: p.severity
                })),
                bonuses: bonuses.map(b => ({
                    id: b.id,
                    title: b.title,
                    amount: parseFloat(b.monetaryValue || 0),
                    date: b.awardDate,
                    type: b.rewardType
                })),
                totalPenalties: -totalPenalties,
                totalBonuses: totalBonuses,
                netAdjustment: totalBonuses - totalPenalties
            });
        } catch (e) {
            next(e);
        }
    };

    // Get salary impact for specific disciplinary action
    const getDisciplinarySalaryImpact = async (req, res, next) => {
        try {
            const { id } = req.params;

            const action = await models.disciplinary_actions.findByPk(id, {
                include: [{
                    model: models.payroll_records,
                    as: 'payrollRecord',
                    attributes: ['id', 'month', 'year', 'totalPay']
                }]
            });

            if (!action) {
                return res.status(404).json({ message: 'Disciplinary action not found' });
            }

            return res.json({
                penaltyAmount: parseFloat(action.penaltyAmount || 0),
                impactOnSalary: action.impactOnSalary,
                appliedToPayroll: action.appliedToPayroll,
                payrollRecord: action.payrollRecord || null
            });
        } catch (e) {
            next(e);
        }
    };

    // Get salary impact for specific reward
    const getRewardSalaryImpact = async (req, res, next) => {
        try {
            const { id } = req.params;

            const reward = await models.rewards_recognitions.findByPk(id, {
                include: [{
                    model: models.payroll_records,
                    as: 'payrollRecord',
                    attributes: ['id', 'month', 'year', 'totalPay']
                }]
            });

            if (!reward) {
                return res.status(404).json({ message: 'Reward not found' });
            }

            return res.json({
                bonusAmount: parseFloat(reward.monetaryValue || 0),
                appliedToPayroll: reward.appliedToPayroll,
                payrollRecord: reward.payrollRecord || null
            });
        } catch (e) {
            next(e);
        }
    };

    return {
        getPayrollAdjustments,
        getDisciplinarySalaryImpact,
        getRewardSalaryImpact
    };
};
