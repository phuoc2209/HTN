// Utility functions for frontend

/**
 * Format currency to Vietnamese format
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
    if (typeof amount !== 'number') return '0 VNĐ';
    return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ';
}

/**
 * Format date to Vietnamese format
 * @param {string|Date} date - The date to format
 * @returns {string} Formatted date string
 */
export function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN');
}

/**
 * Format datetime to Vietnamese format
 * @param {string|Date} date - The datetime to format
 * @returns {string} Formatted datetime string
 */
export function formatDateTime(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleString('vi-VN');
}

/**
 * Get transaction status text in Vietnamese
 * @param {string} status - Transaction status
 * @returns {string} Vietnamese status
 */
export function getTransactionStatusText(status) {
    const statusMap = {
        'new': 'Mới',
        'classified': 'Đã phân loại',
        'assigned': 'Đã gán',
        'reconciled': 'Đã đối soát',
        'locked': 'Đã khoá'
    };
    return statusMap[status] || status;
}

/**
 * Get user role text in Vietnamese
 * @param {string} role - User role
 * @returns {string} Vietnamese role
 */
export function getUserRoleText(role) {
    const roleMap = {
        'admin': 'Quản trị viên',
        'accountant': 'Kế toán',
        'project_manager': 'Quản lý dự án',
        'viewer': 'Người xem',
        'partner': 'Đối tác',
        'hr': 'Nhân sự',
        'manager': 'Quản lý',
        'employee': 'Nhân viên'
    };
    return roleMap[role] || role;
}

/**
 * Get attendance status text in Vietnamese
 * @param {string} status - Attendance status
 * @returns {string} Vietnamese status text
 */
export function getAttendanceStatusText(status) {
    const statusMap = {
        'present': 'Có mặt',
        'absent': 'Vắng mặt',
        'leave': 'Nghỉ phép',
        'late': 'Đi muộn',
        'early': 'Về sớm'
    };
    return statusMap[status] || status;
}

/**
 * Get leave type text in Vietnamese
 * @param {string} type - Leave type
 * @returns {string} Vietnamese leave type text
 */
export function getLeaveTypeText(type) {
    const typeMap = {
        'annual': 'Nghỉ phép năm',
        'sick': 'Nghỉ ốm',
        'personal': 'Nghỉ cá nhân',
        'maternity': 'Nghỉ thai sản',
        'paternity': 'Nghỉ thai sản (nam)',
        'unpaid': 'Nghỉ không lương'
    };
    return typeMap[type] || type;
}

/**
 * Get payroll status text in Vietnamese
 * @param {string} status - Payroll status
 * @returns {string} Vietnamese payroll status text
 */
export function getPayrollStatusText(status) {
    const statusMap = {
        'draft': 'Nháp',
        'calculated': 'Đã tính toán',
        'approved': 'Đã phê duyệt',
        'paid': 'Đã thanh toán'
    };
    return statusMap[status] || status;
}

/**
 * Calculate pagination info
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} total - Total items
 * @returns {object} Pagination info
 */
export function calculatePagination(page = 1, limit = 20, total = 0) {
    const offset = (page - 1) * limit;
    const totalPages = Math.ceil(total / limit);

    return {
        page: parseInt(page),
        limit: parseInt(limit),
        offset,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
    };
}

/**
 * Check if date is within range
 * @param {string|Date} date - Date to check
 * @param {string|Date} startDate - Start date
 * @param {string|Date} endDate - End date
 * @returns {boolean} True if within range
 */
export function isDateInRange(date, startDate, endDate) {
    const d = new Date(date);
    const start = new Date(startDate);
    const end = new Date(endDate);

    return d >= start && d <= end;
}

/**
 * Format time duration in Vietnamese
 * @param {number} hours - Hours (decimal)
 * @returns {string} Formatted duration
 */
export function formatDuration(hours) {
    if (hours < 1) {
        const minutes = Math.round(hours * 60);
        return `${minutes} phút`;
    }

    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);

    if (minutes === 0) {
        return `${wholeHours} giờ`;
    }

    return `${wholeHours} giờ ${minutes} phút`;
}

/**
 * Generate random string
 * @param {number} length - Length of the string
 * @returns {string} Random string
 */
export function generateRandomString(length = 10) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
export function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}





















