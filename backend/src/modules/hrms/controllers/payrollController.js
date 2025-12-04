const PDFDocument = require('pdfkit');
const { Op } = require('sequelize');

module.exports = (models) => {
    const calculate = async (req, res, next) => {
        try {
            const { month, year } = req.body;
            const PayrollComponent = models.PayrollComponent || models.payroll_components;
            const EmployeePayrollComponent = models.EmployeePayrollComponent || models.employee_payroll_components;

            // Get users
            let users = [];
            try {
                users = await models.users.findAll();
            } catch (_) {
                users = [];
            }

            const payrollRecords = [];
            const currentDate = `${year}-${String(month).padStart(2, '0')}-15`;

            for (const user of users) {
                // Get employee's active components
                const employeeComponents = await EmployeePayrollComponent.findAll({
                    where: {
                        userId: user.id,
                        effectiveFrom: { [Op.lte]: currentDate },
                        [Op.or]: [
                            { effectiveTo: null },
                            { effectiveTo: { [Op.gte]: currentDate } }
                        ]
                    },
                    include: [{
                        model: PayrollComponent,
                        as: 'component',
                        where: { isActive: true }
                    }]
                });

                // Calculate attendance for overtime
                let attendanceRecords = [];
                try {
                    attendanceRecords = await models.AttendanceRecord.findAll({
                        where: {
                            userId: user.id,
                            date: {
                                [Op.between]: [
                                    `${year}-${String(month).padStart(2, '0')}-01`,
                                    `${year}-${String(month).padStart(2, '0')}-31`
                                ]
                            }
                        }
                    });
                } catch (_) {
                    attendanceRecords = [];
                }

                const totalOvertimeHours = attendanceRecords.reduce((sum, record) => sum + (parseFloat(record.overtimeHours) || 0), 0);

                // Calculate income
                let totalIncome = 0;
                let baseSalary = 0;
                let overtimeAmount = 0;
                const incomeBreakdown = {};

                for (const empComp of employeeComponents) {
                    const comp = empComp.component;
                    if (comp.type === 'income') {
                        let amount = 0;

                        if (comp.code === 'BASIC_SALARY') {
                            baseSalary = parseFloat(empComp.value) || 0;
                            amount = baseSalary;
                        } else if (comp.code === 'OVERTIME_PAY' && totalOvertimeHours > 0) {
                            overtimeAmount = totalOvertimeHours * (baseSalary / 176) * 1.5; // 176 hours/month
                            amount = overtimeAmount;
                        } else if (comp.calculationMethod === 'percentage') {
                            amount = baseSalary * (parseFloat(comp.defaultValue) / 100);
                        } else {
                            amount = parseFloat(empComp.value) || 0;
                        }

                        totalIncome += amount;
                        incomeBreakdown[comp.code] = amount;
                    }
                }

                // Calculate deductions
                let totalDeduction = 0;
                const deductionBreakdown = {};

                for (const empComp of employeeComponents) {
                    const comp = empComp.component;
                    if (comp.type === 'deduction') {
                        let amount = 0;

                        if (comp.calculationMethod === 'percentage') {
                            amount = baseSalary * (parseFloat(comp.defaultValue) / 100);
                        } else {
                            amount = parseFloat(empComp.value) || 0;
                        }

                        totalDeduction += amount;
                        deductionBreakdown[comp.code] = amount;
                    }
                }

                // ========== NEW: Fetch disciplinary penalties ==========
                const disciplinaryActions = await models.disciplinary_actions.findAll({
                    where: {
                        userId: user.id,
                        impactOnSalary: true,
                        appliedToPayroll: false,
                        actionDate: {
                            [Op.between]: [
                                `${year}-${String(month).padStart(2, '0')}-01`,
                                `${year}-${String(month).padStart(2, '0')}-31`
                            ]
                        }
                    }
                });

                let totalPenalties = 0;
                for (const action of disciplinaryActions) {
                    const penaltyAmount = parseFloat(action.penaltyAmount) || 0;
                    totalPenalties += penaltyAmount;
                }
                if (totalPenalties > 0) {
                    deductionBreakdown['DISCIPLINE_PENALTY'] = totalPenalties;
                    totalDeduction += totalPenalties;
                }

                // ========== NEW: Fetch reward bonuses ==========
                const rewards = await models.rewards_recognitions.findAll({
                    where: {
                        userId: user.id,
                        appliedToPayroll: false,
                        monetaryValue: { [Op.gt]: 0 },
                        awardDate: {
                            [Op.between]: [
                                `${year}-${String(month).padStart(2, '0')}-01`,
                                `${year}-${String(month).padStart(2, '0')}-31`
                            ]
                        }
                    }
                });

                let totalBonuses = 0;
                for (const reward of rewards) {
                    const bonusAmount = parseFloat(reward.monetaryValue) || 0;
                    totalBonuses += bonusAmount;
                }
                if (totalBonuses > 0) {
                    incomeBreakdown['REWARD_BONUS'] = totalBonuses;
                    totalIncome += totalBonuses;
                }

                const totalPay = totalIncome - totalDeduction;

                // Save payroll record
                try {
                    const payrollRecord = await models.payroll_records.create({
                        userId: user.id,
                        month,
                        year,
                        baseSalary,
                        overtimeAmount,
                        totalPay,
                        status: 'calculated',
                        incomeBreakdown: JSON.stringify(incomeBreakdown),
                        deductionBreakdown: JSON.stringify(deductionBreakdown)
                    });
                    payrollRecords.push(payrollRecord);

                    // ========== NEW: Mark disciplinary actions as applied ==========
                    if (disciplinaryActions.length > 0) {
                        await models.disciplinary_actions.update(
                            { appliedToPayroll: true, payrollRecordId: payrollRecord.id },
                            { where: { id: disciplinaryActions.map(a => a.id) } }
                        );
                    }

                    // ========== NEW: Mark rewards as applied ==========
                    if (rewards.length > 0) {
                        await models.rewards_recognitions.update(
                            { appliedToPayroll: true, payrollRecordId: payrollRecord.id },
                            { where: { id: rewards.map(r => r.id) } }
                        );
                    }

                    successCount++;
                } catch (_) {
                    payrollRecords.push({
                        userId: user.id,
                        month,
                        year,
                        baseSalary,
                        overtimeAmount,
                        totalPay,
                        status: 'calculated'
                    });
                }
            }

            return res.json({ success: true, records: payrollRecords });
        } catch (e) {
            console.error('Calculate payroll error:', e);
            return res.json({ success: true, records: [] });
        }
    };

    const summary = async (req, res, next) => {
        try {
            const { month, year } = req.query;

            const whereClause = {};
            if (month && year) {
                whereClause.month = month;
                whereClause.year = year;
            }

            const payrollRecords = await models.payroll_records.findAll({
                where: whereClause,
                include: [{
                    model: models.users,
                    as: 'user',
                    attributes: ['id', 'name', 'email']
                }],
                order: [['totalPay', 'DESC']]
            });

            const totalEmployees = await models.users.count().catch(() => 0);
            const calculatedCount = payrollRecords.length;
            const totalCost = payrollRecords.reduce((sum, record) => sum + parseFloat(record.totalPay || 0), 0);

            return res.json({
                totalEmployees,
                calculatedCount,
                pendingCount: totalEmployees - calculatedCount,
                totalCost,
                records: payrollRecords
            });
        } catch (e) {
            console.error('Summary error:', e);
            return res.json({
                totalEmployees: 0,
                calculatedCount: 0,
                pendingCount: 0,
                totalCost: 0,
                records: []
            });
        }
    };

    const getRecords = async (req, res, next) => {
        try {
            const { month, year } = req.query;

            const payrollRecords = await models.payroll_records.findAll({
                where: month && year ? { month, year } : {},
                order: [['createdAt', 'DESC']]
            });

            return res.json(payrollRecords);
        } catch (e) {
            return res.json([]);
        }
    };

    const exportPayroll = async (req, res, next) => {
        try {
            const { month, year } = req.query;
            const ExcelJS = require('exceljs');

            const payrollRecords = await models.payroll_records.findAll({
                where: month && year ? { month, year } : {},
                include: [{
                    model: models.users,
                    as: 'user',
                    attributes: ['id', 'name', 'email']
                }],
                order: [['userId', 'ASC']]
            });

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Bảng lương');

            // Header
            worksheet.columns = [
                { header: 'Nhân viên', key: 'name', width: 25 },
                { header: 'Lương CB', key: 'baseSalary', width: 15 },
                { header: 'Phụ cấp', key: 'allowances', width: 15 },
                { header: 'Tăng ca', key: 'overtime', width: 15 },
                { header: 'Tổng thu nhập', key: 'totalIncome', width: 18 },
                { header: 'Khấu trừ', key: 'totalDeduction', width: 15 },
                { header: 'Thực nhận', key: 'totalPay', width: 18 },
                { header: 'Trạng thái', key: 'status', width: 12 }
            ];

            // Style header
            worksheet.getRow(1).font = { bold: true };
            worksheet.getRow(1).fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF4CAF50' }
            };

            // Data
            for (const record of payrollRecords) {
                const incomeBreakdown = record.incomeBreakdown ? JSON.parse(record.incomeBreakdown) : {};
                const deductionBreakdown = record.deductionBreakdown ? JSON.parse(record.deductionBreakdown) : {};

                const totalIncome = Object.values(incomeBreakdown).reduce((sum, v) => sum + v, 0);
                const totalDeduction = Object.values(deductionBreakdown).reduce((sum, v) => sum + v, 0);
                const allowances = totalIncome - (parseFloat(record.baseSalary) || 0) - (parseFloat(record.overtimeAmount) || 0);

                worksheet.addRow({
                    name: record.user?.name || `User #${record.userId}`,
                    baseSalary: parseFloat(record.baseSalary) || 0,
                    allowances: allowances,
                    overtime: parseFloat(record.overtimeAmount) || 0,
                    totalIncome: totalIncome,
                    totalDeduction: totalDeduction,
                    totalPay: parseFloat(record.totalPay) || 0,
                    status: record.status === 'locked' ? 'Đã chốt' :
                        record.status === 'approved' ? 'Đã duyệt' :
                            record.status === 'calculated' ? 'Đã tính' : 'Nháp'
                });
            }

            // Format numbers
            worksheet.getColumn('baseSalary').numFmt = '#,##0';
            worksheet.getColumn('allowances').numFmt = '#,##0';
            worksheet.getColumn('overtime').numFmt = '#,##0';
            worksheet.getColumn('totalIncome').numFmt = '#,##0';
            worksheet.getColumn('totalDeduction').numFmt = '#,##0';
            worksheet.getColumn('totalPay').numFmt = '#,##0';

            // Send file
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename="payroll_${month || ''}_${year || ''}.xlsx"`);

            await workbook.xlsx.write(res);
            res.end();
        } catch (e) {
            console.error('Export error:', e);
            return res.status(500).json({ error: 'Export failed' });
        }
    };

    const updateStatus = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            const [updated] = await models.payroll_records.update(
                { status },
                { where: { id } }
            );

            if (updated) {
                const record = await models.payroll_records.findByPk(id);
                return res.json(record);
            }

            return res.status(404).json({ message: 'Payroll record not found' });
        } catch (e) {
            return res.status(500).json({ message: 'Update failed' });
        }
    };

    const getPayslip = async (req, res, next) => {
        try {
            const { month, year } = req.query;
            const userId = req.user?.id || 1;

            const payrollRecord = await models.payroll_records.findOne({
                where: { userId, month, year },
                include: [{ model: models.users, as: 'user', attributes: ['id', 'name', 'email', 'employee_code'] }]
            });

            if (!payrollRecord) {
                return res.status(404).json({ message: 'Payslip not found for this period' });
            }

            // Create PDF
            const doc = new PDFDocument({ margin: 50 });

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="payslip_${month}_${year}.pdf"`);

            doc.pipe(res);

            // Header
            doc.fontSize(20).text('PAYSLIP', { align: 'center' });
            doc.moveDown();

            // Employee info
            doc.fontSize(14).text('Employee Information:');
            doc.fontSize(12).text(`Name: ${payrollRecord.user?.name || payrollRecord.userName || 'Unknown'}`);
            doc.text(`Employee Code: ${payrollRecord.user?.employee_code || 'N/A'}`);
            doc.text(`Email: ${payrollRecord.user?.email || 'N/A'}`);
            doc.moveDown();

            // Payroll period
            doc.fontSize(14).text('Payroll Period:');
            doc.fontSize(12).text(`Month: ${month}/${year}`);
            doc.moveDown();

            // Details
            doc.fontSize(14).text('Earnings & Deductions:');
            doc.fontSize(12);
            doc.text(`Base Salary: ${parseFloat(payrollRecord.baseSalary).toLocaleString('vi-VN')} VND`);
            doc.text(`Overtime: ${parseFloat(payrollRecord.overtimeAmount || 0).toLocaleString('vi-VN')} VND`);
            doc.moveDown();

            // Total
            doc.fontSize(16).text('Total Pay:');
            doc.fontSize(14).text(`${parseFloat(payrollRecord.totalPay).toLocaleString('vi-VN')} VND`, { align: 'right' });

            // Footer
            doc.moveDown(2);
            doc.fontSize(10).text(`Status: ${payrollRecord.status}`, { align: 'left' });
            doc.text('Generated by HTN Attendance System', { align: 'center' });

            doc.end();
        } catch (e) {
            console.error('Payslip generation error:', e);
            return res.status(500).json({ message: 'Failed to generate payslip' });
        }
    };

    const updatePayroll = async (req, res, next) => {
        try {
            const { id } = req.params;
            const payroll = await models.payroll_records.findByPk(id);

            if (!payroll) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi lương' });
            }

            await payroll.update(req.body);
            res.json({ success: true, data: payroll });
        } catch (error) {
            return next(error);
        }
    };

    const approvePayroll = async (req, res, next) => {
        try {
            const { id } = req.params;
            const payroll = await models.payroll_records.findByPk(id);

            if (!payroll) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi lương' });
            }

            await payroll.update({
                status: 'approved',
                approved_by: req.user?.id,
                approved_at: new Date()
            });

            res.json({ success: true, data: payroll, message: 'Đã phê duyệt lương thành công' });
        } catch (error) {
            return next(error);
        }
    };

    const markAsPaid = async (req, res, next) => {
        try {
            const { id } = req.params;
            const payroll = await models.payroll_records.findByPk(id);

            if (!payroll) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi lương' });
            }

            if (payroll.status !== 'approved') {
                return res.status(400).json({ success: false, message: 'Chỉ có thể thanh toán lương đã được phê duyệt' });
            }

            await payroll.update({
                status: 'paid',
                paid_at: new Date()
            });

            res.json({ success: true, data: payroll, message: 'Đã đánh dấu đã thanh toán' });
        } catch (error) {
            return next(error);
        }
    };

    const deletePayroll = async (req, res, next) => {
        try {
            const { id } = req.params;
            const payroll = await models.payroll_records.findByPk(id);

            if (!payroll) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi lương' });
            }

            // Only allow delete if status is draft
            if (payroll.status !== 'draft') {
                return res.status(400).json({ success: false, message: 'Chỉ có thể xóa bản ghi lương ở trạng thái nháp' });
            }

            await payroll.destroy();
            res.json({ success: true, message: 'Đã xóa bản ghi lương thành công' });
        } catch (error) {
            return next(error);
        }
    };

    const lockPayroll = async (req, res, next) => {
        try {
            const { month, year } = req.body;

            const updated = await models.payroll_records.update(
                {
                    status: 'locked',
                    locked_at: new Date(),
                    locked_by: req.user?.id
                },
                {
                    where: {
                        month,
                        year,
                        status: 'calculated'
                    }
                }
            );

            res.json({
                success: true,
                message: `Đã chốt lương tháng ${month}/${year}`,
                recordsLocked: updated[0]
            });
        } catch (error) {
            return next(error);
        }
    };

    return {
        calculate,
        summary,
        getRecords,
        export: exportPayroll,
        updateStatus,
        getPayslip,
        updatePayroll,
        approvePayroll,
        markAsPaid,
        deletePayroll,
        lockPayroll
    };
};




