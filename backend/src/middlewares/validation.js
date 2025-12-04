const { body, param, query, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ',
            errors: errors.array()
        });
    }
    next();
};

// Common validation rules
const commonValidations = {
    id: param('id').isInt({ min: 1 }).withMessage('ID phải là số nguyên dương'),
    email: body('email').isEmail().normalizeEmail().withMessage('Email không hợp lệ'),
    password: body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
    name: body('name').trim().isLength({ min: 1, max: 255 }).withMessage('Tên không được để trống và không quá 255 ký tự'),
    amount: body('amount').isFloat({ min: 0 }).withMessage('Số tiền phải là số dương'),
    date: body().custom((value, { path }) => {
        if (path.includes('date') && value) {
            const date = new Date(value);
            if (isNaN(date.getTime())) {
                throw new Error('Ngày không hợp lệ');
            }
        }
        return true;
    })
};

// Auth validations
const authValidations = {
    login: [
        commonValidations.email,
        body('password').notEmpty().withMessage('Mật khẩu không được để trống'),
        validate
    ]
};

// User validations
const userValidations = {
    create: [
        commonValidations.name,
        commonValidations.email,
        commonValidations.password,
        body('role').isIn(['admin', 'accountant', 'project_manager', 'viewer', 'partner']).withMessage('Vai trò không hợp lệ'),
        body('status').optional().isIn(['active', 'inactive']).withMessage('Trạng thái không hợp lệ'),
        validate
    ],
    update: [
        commonValidations.id,
        commonValidations.name.optional(),
        commonValidations.email.optional(),
        body('password').optional().isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
        body('role').optional().isIn(['admin', 'accountant', 'project_manager', 'viewer', 'partner']).withMessage('Vai trò không hợp lệ'),
        body('status').optional().isIn(['active', 'inactive']).withMessage('Trạng thái không hợp lệ'),
        validate
    ]
};

// Project validations
const projectValidations = {
    create: [
        body('code').trim().isLength({ min: 1, max: 50 }).withMessage('Mã dự án không được để trống và không quá 50 ký tự'),
        commonValidations.name,
        body('status').isIn(['open', 'closed']).withMessage('Trạng thái không hợp lệ'),
        body('budget_amount').optional().isFloat({ min: 0 }).withMessage('Ngân sách phải là số dương'),
        commonValidations.date,
        validate
    ]
};

// Transaction validations
const transactionValidations = {
    assignBulk: [
        body('ids').isArray({ min: 1 }).withMessage('Danh sách ID không được để trống'),
        body('ids.*').isInt({ min: 1 }).withMessage('ID phải là số nguyên dương'),
        body('project_id').optional().isNumeric().withMessage('ID dự án phải là số'),
        body('category_id').optional().isNumeric().withMessage('ID danh mục phải là số'),
        validate
    ],
};

// Attendance validations
const attendanceValidations = {
    checkInOut: [
        body('location').optional().isObject().withMessage('Vị trí phải là object'),
        body('location.lat').optional().isFloat({ min: -90, max: 90 }).withMessage('Vĩ độ không hợp lệ'),
        body('location.lng').optional().isFloat({ min: -180, max: 180 }).withMessage('Kinh độ không hợp lệ'),
        body('deviceType').optional().isIn(['web', 'mobile', 'biometric', 'qr']).withMessage('Loại thiết bị không hợp lệ'),
        validate
    ],
    updateRecord: [
        param('recordId').isUUID().withMessage('ID bản ghi không hợp lệ'),
        body('data').isObject().withMessage('Dữ liệu phải là object'),
        body('reason').trim().isLength({ min: 1 }).withMessage('Lý do không được để trống'),
        validate
    ]
};

// Shift validations
const shiftValidations = {
    create: [
        body('name').trim().isLength({ min: 1, max: 100 }).withMessage('Tên ca không được để trống và không quá 100 ký tự'),
        body('startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Giờ bắt đầu không hợp lệ (HH:MM)'),
        body('endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Giờ kết thúc không hợp lệ (HH:MM)'),
        body('gracePeriod').optional().isInt({ min: 0, max: 60 }).withMessage('Thời gian gia hạn phải từ 0-60 phút'),
        body('departmentId').optional().isUUID().withMessage('ID phòng ban không hợp lệ'),
        validate
    ],
    update: [
        param('shiftId').isUUID().withMessage('ID ca không hợp lệ'),
        body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Tên ca không được để trống và không quá 100 ký tự'),
        body('startTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Giờ bắt đầu không hợp lệ (HH:MM)'),
        body('endTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Giờ kết thúc không hợp lệ (HH:MM)'),
        body('gracePeriod').optional().isInt({ min: 0, max: 60 }).withMessage('Thời gian gia hạn phải từ 0-60 phút'),
        body('departmentId').optional().isUUID().withMessage('ID phòng ban không hợp lệ'),
        validate
    ]
};

// Leave request validations
const leaveRequestValidations = {
    create: [
        body('type').isIn(['annual', 'sick', 'personal', 'maternity', 'paternity', 'unpaid']).withMessage('Loại nghỉ phép không hợp lệ'),
        body('startDate').isISO8601().withMessage('Ngày bắt đầu không hợp lệ'),
        body('endDate').isISO8601().withMessage('Ngày kết thúc không hợp lệ'),
        body('reason').trim().isLength({ min: 1, max: 500 }).withMessage('Lý do không được để trống và không quá 500 ký tự'),
        body('attachmentUrl').optional().isURL().withMessage('URL đính kèm không hợp lệ'),
        validate
    ],
    reject: [
        param('requestId').isUUID().withMessage('ID yêu cầu không hợp lệ'),
        body('reason').trim().isLength({ min: 1, max: 500 }).withMessage('Lý do từ chối không được để trống và không quá 500 ký tự'),
        validate
    ]
};

// Payroll validations
const payrollValidations = {
    calculate: [
        body('userId').isUUID().withMessage('ID người dùng không hợp lệ'),
        body('month').isInt({ min: 1, max: 12 }).withMessage('Tháng phải từ 1-12'),
        body('year').isInt({ min: 2020, max: 2030 }).withMessage('Năm không hợp lệ'),
        validate
    ],
    create: [
        body('userId').isUUID().withMessage('ID người dùng không hợp lệ'),
        body('month').isInt({ min: 1, max: 12 }).withMessage('Tháng phải từ 1-12'),
        body('year').isInt({ min: 2020, max: 2030 }).withMessage('Năm không hợp lệ'),
        body('baseSalary').isFloat({ min: 0 }).withMessage('Lương cơ bản phải là số dương'),
        body('overtimeAmount').optional().isFloat({ min: 0 }).withMessage('Số tiền tăng ca phải là số dương'),
        body('allowances').optional().isObject().withMessage('Phụ cấp phải là object'),
        body('deductions').optional().isObject().withMessage('Khấu trừ phải là object'),
        validate
    ],
    update: [
        param('recordId').isUUID().withMessage('ID bản ghi không hợp lệ'),
        body('baseSalary').optional().isFloat({ min: 0 }).withMessage('Lương cơ bản phải là số dương'),
        body('overtimeAmount').optional().isFloat({ min: 0 }).withMessage('Số tiền tăng ca phải là số dương'),
        body('allowances').optional().isObject().withMessage('Phụ cấp phải là object'),
        body('deductions').optional().isObject().withMessage('Khấu trừ phải là object'),
        body('status').optional().isIn(['draft', 'calculated', 'approved', 'paid']).withMessage('Trạng thái không hợp lệ'),
        validate
    ]
};

// Export individual validation functions
const validateAttendanceData = attendanceValidations.checkInOut;
const validateShiftData = shiftValidations.create;
const validateLeaveRequest = leaveRequestValidations.create;
const validatePayrollData = payrollValidations.calculate;

module.exports = {
    validate,
    commonValidations,
    authValidations,
    userValidations,
    projectValidations,
    transactionValidations,
    attendanceValidations,
    shiftValidations,
    leaveRequestValidations,
    payrollValidations,
    validateAttendanceData,
    validateShiftData,
    validateLeaveRequest,
    validatePayrollData
};
