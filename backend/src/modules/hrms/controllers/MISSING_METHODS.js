/**
 * HRMS Missing Controller Methods
 * Add these methods to respective controller files
 */

// ============================================
// CONTRACT CONTROLLER - Add to contractController.js
// ============================================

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

// Add to exports: deleteContract

// ============================================
// LEAVE CONTROLLER - Add to leaveController.js
// ============================================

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

// Add to exports: deleteLeave

// ============================================
// PAYROLL CONTROLLER - Add to payrollController.js
// ============================================

const updatePayroll = async (req, res, next) => {
    try {
        const { id } = req.params;
        const payroll = await PayrollRecord.findByPk(id);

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
        const payroll = await PayrollRecord.findByPk(id);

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
        const payroll = await PayrollRecord.findByPk(id);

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
        const payroll = await PayrollRecord.findByPk(id);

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

// Add to exports: updatePayroll, approvePayroll, markAsPaid, deletePayroll

// ============================================
// SALARY CONTROLLER - Add to salaryController.js
// ============================================

const deleteSalaryAdjustment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const adjustment = await SalaryAdjustment.findByPk(id);

        if (!adjustment) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy điều chỉnh lương' });
        }

        await adjustment.destroy();
        res.json({ success: true, message: 'Đã xóa điều chỉnh lương thành công' });
    } catch (error) {
        return next(error);
    }
};

// Add to exports: deleteSalaryAdjustment

// ============================================
// PERFORMANCE CONTROLLER - Add to performanceController.js
// ============================================

const deletePerformanceReview = async (req, res, next) => {
    try {
        const { id } = req.params;
        const review = await PerformanceReview.findByPk(id);

        if (!review) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy đánh giá hiệu suất' });
        }

        await review.destroy();
        res.json({ success: true, message: 'Đã xóa đánh giá hiệu suất thành công' });
    } catch (error) {
        return next(error);
    }
};

// Add to exports: deletePerformanceReview

// ============================================
// DISCIPLINARY CONTROLLER - Add to disciplinaryController.js
// ============================================

const deleteDisciplinaryAction = async (req, res, next) => {
    try {
        const { id } = req.params;
        const action = await DisciplinaryAction.findByPk(id);

        if (!action) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy kỷ luật' });
        }

        await action.destroy();
        res.json({ success: true, message: 'Đã xóa kỷ luật thành công' });
    } catch (error) {
        return next(error);
    }
};

// Add to exports: deleteDisciplinaryAction

// ============================================
// TRAINING CONTROLLER - Add to trainingController.js
// ============================================

const deleteTrainingProgram = async (req, res, next) => {
    try {
        const { id } = req.params;
        const program = await TrainingProgram.findByPk(id);

        if (!program) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy chương trình đào tạo' });
        }

        await program.destroy();
        res.json({ success: true, message: 'Đã xóa chương trình đào tạo thành công' });
    } catch (error) {
        return next(error);
    }
};

const evaluateEnrollment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { evaluation_score, evaluation_notes } = req.body;

        const enrollment = await TrainingEnrollment.findByPk(id);

        if (!enrollment) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy đăng ký đào tạo' });
        }

        if (enrollment.status !== 'completed') {
            return res.status(400).json({ success: false, message: 'Chỉ có thể đánh giá các khóa đã hoàn thành' });
        }

        await enrollment.update({
            evaluation_score,
            evaluation_notes,
            evaluated_at: new Date()
        });

        res.json({ success: true, data: enrollment, message: 'Đã đánh giá thành công' });
    } catch (error) {
        return next(error);
    }
};

const deleteEnrollment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const enrollment = await TrainingEnrollment.findByPk(id);

        if (!enrollment) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy đăng ký đào tạo' });
        }

        await enrollment.destroy();
        res.json({ success: true, message: 'Đã xóa đăng ký đào tạo thành công' });
    } catch (error) {
        return next(error);
    }
};

// Add to exports: deleteTrainingProgram, evaluateEnrollment, deleteEnrollment

// ============================================
// INSURANCE CONTROLLER - Add to insuranceController.js
// ============================================

const deleteRecord = async (req, res, next) => {
    try {
        const { id } = req.params;
        const record = await SocialInsuranceRecord.findByPk(id);

        if (!record) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ bảo hiểm' });
        }

        await record.destroy();
        res.json({ success: true, message: 'Đã xóa hồ sơ bảo hiểm thành công' });
    } catch (error) {
        return next(error);
    }
};

// Add to exports: deleteRecord

// ============================================
// REPORT CONTROLLER - Add to reportController.js
// ============================================

const exportHeadcount = async (req, res, next) => {
    try {
        // Implementation for exporting headcount report
        // Use ExcelJS or similar library
        res.json({ success: true, message: 'Export headcount - To be implemented' });
    } catch (error) {
        return next(error);
    }
};

const exportLeave = async (req, res, next) => {
    try {
        res.json({ success: true, message: 'Export leave - To be implemented' });
    } catch (error) {
        return next(error);
    }
};

const exportContracts = async (req, res, next) => {
    try {
        res.json({ success: true, message: 'Export contracts - To be implemented' });
    } catch (error) {
        return next(error);
    }
};

const exportPayroll = async (req, res, next) => {
    try {
        res.json({ success: true, message: 'Export payroll - To be implemented' });
    } catch (error) {
        return next(error);
    }
};

const exportPerformance = async (req, res, next) => {
    try {
        res.json({ success: true, message: 'Export performance - To be implemented' });
    } catch (error) {
        return next(error);
    }
};

// Add to exports: exportHeadcount, exportLeave, exportContracts, exportPayroll, exportPerformance
