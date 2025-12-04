// Application constants
const APP_CONSTANTS = {
    // Transaction statuses
    TRANSACTION_STATUS: {
        NEW: 'new',
        CLASSIFIED: 'classified',
        ASSIGNED: 'assigned',
        RECONCILED: 'reconciled',
        LOCKED: 'locked'
    },

    // Transaction directions
    TRANSACTION_DIRECTION: {
        INCOME: 'income',
        EXPENSE: 'expense'
    },

    // User roles
    USER_ROLES: {
        ADMIN: 'admin',
        ACCOUNTANT: 'accountant',
        PROJECT_MANAGER: 'project_manager',
        VIEWER: 'viewer',
        PARTNER: 'partner',
        HR: 'hr',
        MANAGER: 'manager',
        EMPLOYEE: 'employee'
    },

    // User status
    USER_STATUS: {
        ACTIVE: 'active',
        INACTIVE: 'inactive'
    },

    // Project status
    PROJECT_STATUS: {
        OPEN: 'open',
        CLOSED: 'closed'
    },

    // Category types
    CATEGORY_TYPE: {
        INCOME: 'income',
        EXPENSE: 'expense'
    },

    // Rule match types
    RULE_MATCH_TYPE: {
        KEYWORD: 'keyword',
        REGEX: 'regex'
    },

    // Rule fields to match
    RULE_FIELD: {
        DESCRIPTION: 'description',
        COUNTERPARTY: 'counterparty',
        AMOUNT: 'amount',
        REF_NO: 'ref_no'
    },

    // File upload limits
    FILE_LIMITS: {
        MAX_SIZE: 50 * 1024 * 1024, // 50MB
        ALLOWED_TYPES: ['.xlsx', '.xls', '.csv'],
        ALLOWED_MIME_TYPES: [
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-excel',
            'text/csv'
        ]
    },

    // Pagination defaults
    PAGINATION: {
        DEFAULT_PAGE: 1,
        DEFAULT_LIMIT: 20,
        MAX_LIMIT: 1000
    },

    // OTP settings
    OTP: {
        LENGTH: 6,
        EXPIRES_IN: 5 * 60 * 1000, // 5 minutes in milliseconds
        MAX_ATTEMPTS: 3
    },

    // JWT settings
    JWT: {
        DEFAULT_EXPIRES_IN: '8h',
        REFRESH_EXPIRES_IN: '7d'
    },

    // Database query limits
    QUERY_LIMITS: {
        MAX_TRANSACTIONS_PER_REQUEST: 1000,
        MAX_RULES_TO_APPLY: 5000,
        MAX_BULK_OPERATIONS: 100
    },

    // Export formats
    EXPORT_FORMATS: {
        EXCEL: 'excel',
        CSV: 'csv',
        PDF: 'pdf'
    },

    // Audit actions
    AUDIT_ACTIONS: {
        CREATE: 'create',
        UPDATE: 'update',
        DELETE: 'delete',
        LOGIN: 'login',
        LOGOUT: 'logout',
        IMPORT: 'import',
        EXPORT: 'export',
        APPROVE: 'approve',
        REJECT: 'reject'
    },

    // Email templates
    EMAIL_TEMPLATES: {
        OTP: 'otp',
        WELCOME: 'welcome',
        PASSWORD_RESET: 'password_reset',
        NOTIFICATION: 'notification'
    },

    // Bank integration
    BANK_INTEGRATION: {
        ACB: 'ACB',
        VCB: 'VCB',
        BIDV: 'BIDV',
        TPB: 'TPB'
    },

    // Currency codes
    CURRENCY: {
        VND: 'VND',
        USD: 'USD',
        EUR: 'EUR'
    },

    // Notification types
    NOTIFICATION_TYPES: {
        INFO: 'info',
        WARNING: 'warning',
        ERROR: 'error',
        SUCCESS: 'success'
    },

    // File storage paths
    STORAGE_PATHS: {
        UPLOADS: 'uploads',
        TEMP: 'temp',
        EXPORTS: 'exports',
        BACKUPS: 'backups'
    },

    // Validation rules
    VALIDATION: {
        MIN_PASSWORD_LENGTH: 6,
        MAX_PASSWORD_LENGTH: 128,
        MIN_NAME_LENGTH: 1,
        MAX_NAME_LENGTH: 255,
        MIN_CODE_LENGTH: 1,
        MAX_CODE_LENGTH: 50,
        MIN_AMOUNT: 0,
        MAX_AMOUNT: 999999999999.99
    },

    // Error codes
    ERROR_CODES: {
        VALIDATION_ERROR: 'VALIDATION_ERROR',
        AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
        AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
        NOT_FOUND: 'NOT_FOUND',
        DUPLICATE_ERROR: 'DUPLICATE_ERROR',
        FILE_ERROR: 'FILE_ERROR',
        DATABASE_ERROR: 'DATABASE_ERROR',
        EXTERNAL_API_ERROR: 'EXTERNAL_API_ERROR'
    },

    // Success messages
    SUCCESS_MESSAGES: {
        CREATED: 'Tạo thành công',
        UPDATED: 'Cập nhật thành công',
        DELETED: 'Xóa thành công',
        IMPORTED: 'Import thành công',
        EXPORTED: 'Export thành công',
        SENT: 'Gửi thành công',
        APPROVED: 'Phê duyệt thành công',
        REJECTED: 'Từ chối thành công'
    },

    // Error messages
    ERROR_MESSAGES: {
        INTERNAL_ERROR: 'Có lỗi xảy ra, vui lòng thử lại',
        VALIDATION_ERROR: 'Dữ liệu không hợp lệ',
        NOT_FOUND: 'Không tìm thấy dữ liệu',
        UNAUTHORIZED: 'Không có quyền truy cập',
        FORBIDDEN: 'Bị cấm truy cập',
        DUPLICATE: 'Dữ liệu đã tồn tại',
        FILE_TOO_LARGE: 'File quá lớn',
        INVALID_FILE_TYPE: 'Loại file không được hỗ trợ',
        EXPIRED_TOKEN: 'Token đã hết hạn',
        INVALID_TOKEN: 'Token không hợp lệ',
        INVALID_CREDENTIALS: 'Thông tin đăng nhập không đúng',
        ACCOUNT_LOCKED: 'Tài khoản đã bị khóa',
        EMAIL_NOT_VERIFIED: 'Email chưa được xác thực'
    },

    // ===== ATTENDANCE CONSTANTS =====

    // Attendance statuses
    ATTENDANCE_STATUS: {
        PRESENT: 'present',
        ABSENT: 'absent',
        LEAVE: 'leave',
        LATE: 'late',
        EARLY: 'early'
    },

    // Leave types
    LEAVE_TYPES: {
        ANNUAL: 'annual',
        SICK: 'sick',
        PERSONAL: 'personal',
        MATERNITY: 'maternity',
        PATERNITY: 'paternity',
        UNPAID: 'unpaid'
    },

    // Leave request statuses
    LEAVE_REQUEST_STATUS: {
        PENDING: 'pending',
        APPROVED: 'approved',
        REJECTED: 'rejected'
    },

    // Payroll statuses
    PAYROLL_STATUS: {
        DRAFT: 'draft',
        CALCULATED: 'calculated',
        APPROVED: 'approved',
        PAID: 'paid'
    },

    // Device types for check-in/out
    DEVICE_TYPES: {
        WEB: 'web',
        MOBILE: 'mobile',
        BIOMETRIC: 'biometric',
        QR: 'qr',
        RFID: 'rfid'
    },

    // Compliance violation severities
    COMPLIANCE_SEVERITY: {
        LOW: 'LOW',
        MEDIUM: 'MEDIUM',
        HIGH: 'HIGH',
        CRITICAL: 'CRITICAL'
    },

    // Overtime limits (Vietnamese labor law)
    OVERTIME_LIMITS: {
        DAILY_HOURS: 4, // Maximum overtime hours per day
        MONTHLY_HOURS: 200, // Maximum overtime hours per year
        WEEKLY_HOURS: 40 // Maximum working hours per week
    },

    // Working hours
    WORKING_HOURS: {
        STANDARD_DAILY: 8, // Standard working hours per day
        STANDARD_WEEKLY: 40, // Standard working hours per week
        GRACE_PERIOD: 15 // Grace period in minutes
    },

    // Attendance priorities
    ATTENDANCE_PRIORITY: {
        LOW: 'low',
        MEDIUM: 'medium',
        HIGH: 'high',
        URGENT: 'urgent'
    },

    // Notification types for attendance
    ATTENDANCE_NOTIFICATIONS: {
        CHECK_IN: 'check_in',
        CHECK_OUT: 'check_out',
        LATE_ARRIVAL: 'late_arrival',
        EARLY_DEPARTURE: 'early_departure',
        OVERTIME_WARNING: 'overtime_warning',
        LEAVE_REQUEST: 'leave_request',
        LEAVE_APPROVED: 'leave_approved',
        LEAVE_REJECTED: 'leave_rejected',
        PAYROLL_GENERATED: 'payroll_generated',
        COMPLIANCE_VIOLATION: 'compliance_violation'
    },

    // Geofencing settings
    GEOFENCING: {
        DEFAULT_RADIUS: 100, // Default radius in meters
        MAX_RADIUS: 1000, // Maximum allowed radius
        MIN_RADIUS: 10 // Minimum allowed radius
    },

    // Biometric integration
    BIOMETRIC_TYPES: {
        FINGERPRINT: 'fingerprint',
        FACIAL: 'facial',
        IRIS: 'iris',
        PALM: 'palm'
    },

    // Payroll calculation periods
    PAYROLL_PERIODS: {
        MONTHLY: 'monthly',
        BIWEEKLY: 'biweekly',
        WEEKLY: 'weekly',
        DAILY: 'daily'
    },

    // Tax brackets (Vietnamese tax system)
    TAX_BRACKETS: {
        BRACKET_1: { min: 0, max: 5000000, rate: 0 },
        BRACKET_2: { min: 5000000, max: 10000000, rate: 0.05 },
        BRACKET_3: { min: 10000000, max: 18000000, rate: 0.1 },
        BRACKET_4: { min: 18000000, max: 32000000, rate: 0.15 },
        BRACKET_5: { min: 32000000, max: 52000000, rate: 0.2 },
        BRACKET_6: { min: 52000000, max: 80000000, rate: 0.25 },
        BRACKET_7: { min: 80000000, max: Infinity, rate: 0.3 }
    },

    // Insurance rates (Vietnamese social insurance)
    INSURANCE_RATES: {
        SOCIAL: 0.08, // 8% social insurance
        HEALTH: 0.015, // 1.5% health insurance
        UNEMPLOYMENT: 0.01 // 1% unemployment insurance
    }
};

// Helper functions for constants
const getConstant = (category, key) => {
    return APP_CONSTANTS[category]?.[key];
};

const getTransactionStatusText = (status) => {
    const statusTexts = {
        [APP_CONSTANTS.TRANSACTION_STATUS.NEW]: 'Mới',
        [APP_CONSTANTS.TRANSACTION_STATUS.CLASSIFIED]: 'Đã phân loại',
        [APP_CONSTANTS.TRANSACTION_STATUS.ASSIGNED]: 'Đã gán',
        [APP_CONSTANTS.TRANSACTION_STATUS.RECONCILED]: 'Đã đối soát',
        [APP_CONSTANTS.TRANSACTION_STATUS.LOCKED]: 'Đã khoá'
    };
    return statusTexts[status] || status;
};

const getUserRoleText = (role) => {
    const roleTexts = {
        [APP_CONSTANTS.USER_ROLES.ADMIN]: 'Quản trị viên',
        [APP_CONSTANTS.USER_ROLES.ACCOUNTANT]: 'Kế toán',
        [APP_CONSTANTS.USER_ROLES.PROJECT_MANAGER]: 'Quản lý dự án',
        [APP_CONSTANTS.USER_ROLES.VIEWER]: 'Người xem',
        [APP_CONSTANTS.USER_ROLES.PARTNER]: 'Đối tác'
    };
    return roleTexts[role] || role;
};

const getProjectStatusText = (status) => {
    const statusTexts = {
        [APP_CONSTANTS.PROJECT_STATUS.OPEN]: 'Mở',
        [APP_CONSTANTS.PROJECT_STATUS.CLOSED]: 'Đóng'
    };
    return statusTexts[status] || status;
};

const getCategoryTypeText = (type) => {
    const typeTexts = {
        [APP_CONSTANTS.CATEGORY_TYPE.INCOME]: 'Thu nhập',
        [APP_CONSTANTS.CATEGORY_TYPE.EXPENSE]: 'Chi phí'
    };
    return typeTexts[type] || type;
};

// Attendance helper functions
const getAttendanceStatusText = (status) => {
    const statusTexts = {
        [APP_CONSTANTS.ATTENDANCE_STATUS.PRESENT]: 'Có mặt',
        [APP_CONSTANTS.ATTENDANCE_STATUS.ABSENT]: 'Vắng mặt',
        [APP_CONSTANTS.ATTENDANCE_STATUS.LEAVE]: 'Nghỉ phép',
        [APP_CONSTANTS.ATTENDANCE_STATUS.LATE]: 'Đi muộn',
        [APP_CONSTANTS.ATTENDANCE_STATUS.EARLY]: 'Về sớm'
    };
    return statusTexts[status] || status;
};

const getLeaveTypeText = (type) => {
    const typeTexts = {
        [APP_CONSTANTS.LEAVE_TYPES.ANNUAL]: 'Nghỉ phép năm',
        [APP_CONSTANTS.LEAVE_TYPES.SICK]: 'Nghỉ ốm',
        [APP_CONSTANTS.LEAVE_TYPES.PERSONAL]: 'Nghỉ cá nhân',
        [APP_CONSTANTS.LEAVE_TYPES.MATERNITY]: 'Nghỉ thai sản',
        [APP_CONSTANTS.LEAVE_TYPES.PATERNITY]: 'Nghỉ thai sản (nam)',
        [APP_CONSTANTS.LEAVE_TYPES.UNPAID]: 'Nghỉ không lương'
    };
    return typeTexts[type] || type;
};

const getPayrollStatusText = (status) => {
    const statusTexts = {
        [APP_CONSTANTS.PAYROLL_STATUS.DRAFT]: 'Nháp',
        [APP_CONSTANTS.PAYROLL_STATUS.CALCULATED]: 'Đã tính toán',
        [APP_CONSTANTS.PAYROLL_STATUS.APPROVED]: 'Đã phê duyệt',
        [APP_CONSTANTS.PAYROLL_STATUS.PAID]: 'Đã thanh toán'
    };
    return statusTexts[status] || status;
};

const getComplianceSeverityText = (severity) => {
    const severityTexts = {
        [APP_CONSTANTS.COMPLIANCE_SEVERITY.LOW]: 'Thấp',
        [APP_CONSTANTS.COMPLIANCE_SEVERITY.MEDIUM]: 'Trung bình',
        [APP_CONSTANTS.COMPLIANCE_SEVERITY.HIGH]: 'Cao',
        [APP_CONSTANTS.COMPLIANCE_SEVERITY.CRITICAL]: 'Nghiêm trọng'
    };
    return severityTexts[severity] || severity;
};

module.exports = {
    ...APP_CONSTANTS,
    getConstant,
    getTransactionStatusText,
    getUserRoleText,
    getProjectStatusText,
    getCategoryTypeText,
    getAttendanceStatusText,
    getLeaveTypeText,
    getPayrollStatusText,
    getComplianceSeverityText
};









