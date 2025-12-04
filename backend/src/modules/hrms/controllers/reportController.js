const { fn, col } = require('sequelize');

module.exports = (models) => {
    const Users = models.users || models.User;
    const Departments = models.departments || models.Department;
    const LeaveRequest = models.leave_requests || models.LeaveRequest;
    const Contract = models.employment_contracts || models.EmploymentContract;
    const Payroll = models.payroll_records || models.PayrollRecord;
    const PerformanceReview = models.performance_reviews || models.PerformanceReview;

    const headcount = async (req, res, next) => {
        try {
            const byStatusRaw = await Users.findAll({
                attributes: ['employment_status', [fn('COUNT', col('id')), 'count']],
                group: ['employment_status']
            });

            const byDepartmentRaw = await Users.findAll({
                attributes: ['department_id', [fn('COUNT', col('users.id')), 'count']],
                include: [{
                    model: Departments,
                    as: 'department',
                    attributes: ['name']
                }],
                group: ['users.department_id', 'department.id']
            });

            return res.json({
                byStatus: byStatusRaw.map((item) => ({
                    status: item.employment_status || 'unknown',
                    count: Number(item.get('count'))
                })),
                byDepartment: byDepartmentRaw.map((item) => ({
                    departmentId: item.department_id,
                    departmentName: item.department?.name || 'Chưa phân bổ',
                    count: Number(item.get('count'))
                }))
            });
        } catch (error) {
            return next(error);
        }
    };

    const leave = async (req, res, next) => {
        try {
            const aggregates = await LeaveRequest.findAll({
                attributes: [
                    'status',
                    [fn('COUNT', col('id')), 'count'],
                    [fn('SUM', col('days_requested')), 'days']
                ],
                group: ['status']
            });

            const topUsersRaw = await LeaveRequest.findAll({
                attributes: ['userId', [fn('SUM', col('days_requested')), 'days']],
                include: [{
                    model: Users,
                    as: 'user',
                    attributes: ['name', 'department_id']
                }],
                group: ['userId'],
                order: [[fn('SUM', col('days_requested')), 'DESC']],
                limit: 5
            });

            return res.json({
                summary: aggregates.map((item) => ({
                    status: item.status,
                    count: Number(item.get('count')),
                    days: Number(item.get('days') || 0)
                })),
                topUsers: topUsersRaw.map((item) => ({
                    userId: item.userId,
                    name: item.user?.name,
                    departmentId: item.user?.department_id,
                    days: Number(item.get('days') || 0)
                }))
            });
        } catch (error) {
            return next(error);
        }
    };

    const contracts = async (req, res, next) => {
        try {
            const summary = await Contract.findAll({
                attributes: ['contract_type', 'status', [fn('COUNT', col('id')), 'count']],
                group: ['contract_type', 'status']
            });

            const expiring = await Contract.findAll({
                where: { status: 'active' },
                attributes: ['user_id', 'end_date', 'contract_type'],
                include: [{
                    model: Users,
                    as: 'employee',
                    attributes: ['name', 'department_id']
                }],
                order: [['end_date', 'ASC']],
                limit: 10
            });

            return res.json({
                summary: summary.map((item) => ({
                    contractType: item.contract_type,
                    status: item.status,
                    count: Number(item.get('count'))
                })),
                expiringSoon: expiring
            });
        } catch (error) {
            return next(error);
        }
    };

    const payroll = async (req, res, next) => {
        try {
            const { month, year } = req.query;
            const where = {};
            if (month) where.month = month;
            if (year) where.year = year;

            const [totalCost, recordCount, paidCount] = await Promise.all([
                Payroll.sum('totalPay', { where }),
                Payroll.count({ where }),
                Payroll.count({ where: { ...where, status: 'paid' } })
            ]);

            return res.json({
                totalCost: totalCost || 0,
                recordCount,
                paidCount,
                unpaidCount: recordCount - paidCount
            });
        } catch (error) {
            return next(error);
        }
    };

    const performance = async (req, res, next) => {
        try {
            const aggregates = await PerformanceReview.findAll({
                attributes: [
                    'review_type',
                    [fn('AVG', col('overall_rating')), 'avgRating'],
                    [fn('COUNT', col('id')), 'count']
                ],
                group: ['review_type']
            });

            const pending = await PerformanceReview.count({ where: { status: 'submitted' } });
            const approved = await PerformanceReview.count({ where: { status: 'approved' } });

            return res.json({
                breakdown: aggregates.map((item) => ({
                    reviewType: item.review_type,
                    avgRating: Number(item.get('avgRating') || 0).toFixed(2),
                    count: Number(item.get('count'))
                })),
                pending,
                approved
            });
        } catch (error) {
            return next(error);
        }
    };

    // Import export service
    const exportService = require('../services/reportExportService')(models);

    const exportHeadcount = async (req, res, next) => {
        try {
            const data = await headcount(req, { json: (d) => d }, next);
            const csv = await exportService.exportHeadcountReport(data);
            exportService.setCsvHeaders(res, `headcount_report_${new Date().toISOString().split('T')[0]}.csv`);
            return res.send('\ufeff' + csv);
        } catch (error) {
            return next(error);
        }
    };

    const exportLeave = async (req, res, next) => {
        try {
            const data = await leave(req, { json: (d) => d }, next);
            const csv = await exportService.exportLeaveReport(data);
            exportService.setCsvHeaders(res, `leave_report_${new Date().toISOString().split('T')[0]}.csv`);
            return res.send('\ufeff' + csv);
        } catch (error) {
            return next(error);
        }
    };

    const exportContracts = async (req, res, next) => {
        try {
            const data = await contracts(req, { json: (d) => d }, next);
            const csv = await exportService.exportContractsReport(data);
            exportService.setCsvHeaders(res, `contracts_report_${new Date().toISOString().split('T')[0]}.csv`);
            return res.send('\ufeff' + csv);
        } catch (error) {
            return next(error);
        }
    };

    const exportPayroll = async (req, res, next) => {
        try {
            const data = await payroll(req, { json: (d) => d }, next);
            const csv = await exportService.exportPayrollReport(data);
            exportService.setCsvHeaders(res, `payroll_report_${new Date().toISOString().split('T')[0]}.csv`);
            return res.send('\ufeff' + csv);
        } catch (error) {
            return next(error);
        }
    };

    const exportPerformance = async (req, res, next) => {
        try {
            const data = await performance(req, { json: (d) => d }, next);
            const csv = await exportService.exportPerformanceReport(data);
            exportService.setCsvHeaders(res, `performance_report_${new Date().toISOString().split('T')[0]}.csv`);
            return res.send('\ufeff' + csv);
        } catch (error) {
            return next(error);
        }
    };

    return {
        headcount,
        leave,
        contracts,
        payroll,
        performance,
        exportHeadcount,
        exportLeave,
        exportContracts,
        exportPayroll,
        exportPerformance
    };
};
