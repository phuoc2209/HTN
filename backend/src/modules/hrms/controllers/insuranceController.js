const { Op } = require('sequelize');

module.exports = (models) => {
    const Insurance = models.social_insurance_records || models.SocialInsuranceRecord;
    const User = models.users || models.User;

    const ensurePrivileged = (req) => {
        const roles = Array.isArray(req.user?.role) ? req.user.role : [req.user?.role];
        return roles.some((role) => ['admin', 'hr', 'manager'].includes(role));
    };

    const listRecords = async (req, res, next) => {
        try {
            const where = {};
            const { status, userId, q } = req.query;

            if (!ensurePrivileged(req)) {
                where.user_id = req.user?.id;
            } else if (userId) {
                where.user_id = userId;
            }

            if (status) where.status = status;
            if (q) {
                where[Op.or] = [
                    { insurance_number: { [Op.like]: `%${q}%` } }
                ];
            }

            const records = await Insurance.findAll({
                where,
                include: [{
                    model: User,
                    as: 'employee',
                    attributes: ['id', 'name', 'email', 'employee_code']
                }],
                order: [['updated_at', 'DESC']]
            });

            return res.json(records);
        } catch (error) {
            return next(error);
        }
    };

    const enroll = async (req, res, next) => {
        try {
            const payload = req.body;
            const record = await Insurance.create({
                user_id: payload.user_id,
                insurance_number: payload.insurance_number,
                contribution_rate: payload.contribution_rate,
                salary_base: payload.salary_base,
                status: payload.status || 'draft',
                effective_date: payload.effective_date,
                expiry_date: payload.expiry_date,
                notes: payload.notes,
                created_by: req.user?.id
            });

            return res.status(201).json(record);
        } catch (error) {
            return next(error);
        }
    };

    const updateRecord = async (req, res, next) => {
        try {
            const { id } = req.params;
            const record = await Insurance.findByPk(id);
            if (!record) return res.status(404).json({ message: 'Không tìm thấy hồ sơ bảo hiểm' });

            await record.update(req.body);
            return res.json(record);
        } catch (error) {
            return next(error);
        }
    };

    const submitContribution = async (req, res, next) => {
        try {
            const { id } = req.params;
            const record = await Insurance.findByPk(id);
            if (!record) return res.status(404).json({ message: 'Không tìm thấy hồ sơ bảo hiểm' });

            await record.update({
                status: 'active',
                submitted_at: new Date(),
                notes: req.body?.notes || record.notes
            });

            return res.json(record);
        } catch (error) {
            return next(error);
        }
    };

    const closeRecord = async (req, res, next) => {
        try {
            const { id } = req.params;
            const record = await Insurance.findByPk(id);
            if (!record) return res.status(404).json({ message: 'Không tìm thấy hồ sơ bảo hiểm' });

            await record.update({
                status: 'closed',
                expiry_date: req.body?.expiry_date || record.expiry_date || new Date(),
                notes: req.body?.notes || record.notes
            });

            return res.json(record);
        } catch (error) {
            return next(error);
        }
    };

    const getSummary = async (req, res, next) => {
        try {
            const [activeCount, closedCount, totalContribution] = await Promise.all([
                Insurance.count({ where: { status: 'active' } }),
                Insurance.count({ where: { status: 'closed' } }),
                Insurance.sum('salary_base', { where: { status: { [Op.in]: ['active', 'adjusting'] } } })
            ]);

            return res.json({
                activeCount,
                closedCount,
                adjustingCount: await Insurance.count({ where: { status: 'adjusting' } }),
                totalContribution: totalContribution || 0
            });
        } catch (error) {
            return next(error);
        }
    };

    const deleteRecord = async (req, res, next) => {
        try {
            const { id } = req.params;
            const record = await Insurance.findByPk(id);
            if (!record) return res.status(404).json({ message: 'Không tìm thấy hồ sơ bảo hiểm' });

            await record.destroy();
            return res.json({ message: 'Xóa thành công' });
        } catch (error) {
            return next(error);
        }
    };

    const exportReport = async (req, res, next) => {
        try {
            const ExcelJS = require('exceljs');
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Báo cáo BHXH');

            // Header
            worksheet.columns = [
                { header: 'Mã NV', key: 'employee_code', width: 15 },
                { header: 'Tên nhân viên', key: 'name', width: 25 },
                { header: 'Số sổ BHXH', key: 'insurance_number', width: 20 },
                { header: 'Mức lương đóng', key: 'salary_base', width: 18 },
                { header: 'Tỷ lệ đóng (%)', key: 'contribution_rate', width: 15 },
                { header: 'Số tiền đóng', key: 'amount', width: 18 },
                { header: 'Ngày hiệu lực', key: 'effective_date', width: 15 },
                { header: 'Ngày hết hạn', key: 'expiry_date', width: 15 },
                { header: 'Trạng thái', key: 'status', width: 15 }
            ];

            // Fetch data
            const records = await Insurance.findAll({
                include: [{
                    model: User,
                    as: 'employee',
                    attributes: ['id', 'name', 'email', 'employee_code']
                }],
                order: [['updated_at', 'DESC']]
            });

            // Add rows
            records.forEach(record => {
                const salaryBase = parseFloat(record.salary_base) || 0;
                const rate = parseFloat(record.contribution_rate) || 0;
                const amount = (salaryBase * rate / 100).toFixed(2);

                worksheet.addRow({
                    employee_code: record.employee?.employee_code || '',
                    name: record.employee?.name || '',
                    insurance_number: record.insurance_number,
                    salary_base: salaryBase,
                    contribution_rate: rate,
                    amount: amount,
                    effective_date: record.effective_date,
                    expiry_date: record.expiry_date || 'N/A',
                    status: record.status
                });
            });

            // Style header
            worksheet.getRow(1).font = { bold: true };
            worksheet.getRow(1).fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF4472C4' }
            };
            worksheet.getRow(1).font = { color: { argb: 'FFFFFFFF' }, bold: true };

            // Send file
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=insurance_report_${new Date().toISOString().split('T')[0]}.xlsx`);

            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            return next(error);
        }
    };

    return {
        listRecords,
        enroll,
        updateRecord,
        submitContribution,
        closeRecord,
        getSummary,
        deleteRecord,
        exportReport
    };
};
