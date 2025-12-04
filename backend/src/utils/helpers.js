const crypto = require('crypto');

/**
 * Format currency to Vietnamese format
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount) {
    if (typeof amount !== 'number') return '0 VNĐ';
    return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ';
}

/**
 * Format date to Vietnamese format
 * @param {string|Date} date - The date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('vi-VN');
}

/**
 * Format datetime to Vietnamese format
 * @param {string|Date} date - The datetime to format
 * @returns {string} Formatted datetime string
 */
function formatDateTime(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleString('vi-VN');
}

/**
 * Generate a random string
 * @param {number} length - Length of the string
 * @returns {string} Random string
 */
function generateRandomString(length = 10) {
    return crypto.randomBytes(length).toString('hex').slice(0, length);
}

/**
 * Calculate profit margin percentage
 * @param {number} revenue - Revenue amount
 * @param {number} cost - Cost amount
 * @returns {number} Profit margin percentage
 */
function calculateProfitMargin(revenue, cost) {
    if (!revenue || revenue === 0) return 0;
    return ((revenue - cost) / revenue) * 100;
}

/**
 * Validate Vietnamese phone number
 * @param {string} phone - Phone number to validate
 * @returns {boolean} True if valid
 */
function isValidVietnamesePhone(phone) {
    const phoneRegex = /^(\+84|84|0)[1-9][0-9]{8,9}$/;
    return phoneRegex.test(phone);
}

/**
 * Validate Vietnamese tax code
 * @param {string} taxCode - Tax code to validate
 * @returns {boolean} True if valid
 */
function isValidVietnameseTaxCode(taxCode) {
    const taxCodeRegex = /^[0-9]{10,13}$/;
    return taxCodeRegex.test(taxCode);
}

/**
 * Parse amount from Vietnamese currency string
 * @param {string} amountStr - Amount string (e.g., "1.000.000 VNĐ")
 * @returns {number} Parsed amount
 */
function parseAmount(amountStr) {
    if (!amountStr) return 0;
    const cleaned = amountStr.replace(/[^\d]/g, '');
    return parseInt(cleaned) || 0;
}

/**
 * Get transaction status in Vietnamese
 * @param {string} status - Transaction status
 * @returns {string} Vietnamese status
 */
function getTransactionStatusText(status) {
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
 * Get user role in Vietnamese
 * @param {string} role - User role
 * @returns {string} Vietnamese role
 */
function getUserRoleText(role) {
    const roleMap = {
        'admin': 'Quản trị viên',
        'accountant': 'Kế toán',
        'project_manager': 'Quản lý dự án',
        'viewer': 'Người xem',
        'partner': 'Đối tác'
    };
    return roleMap[role] || role;
}

/**
 * Calculate pagination info
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} total - Total items
 * @returns {object} Pagination info
 */
function calculatePagination(page = 1, limit = 20, total = 0) {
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
 * Sanitize filename for safe storage
 * @param {string} filename - Original filename
 * @returns {string} Sanitized filename
 */
function sanitizeFilename(filename) {
    return filename
        .replace(/[^a-zA-Z0-9.-]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '');
}

/**
 * Generate file hash for duplicate detection
 * @param {Buffer} buffer - File buffer
 * @returns {string} SHA256 hash
 */
function generateFileHash(buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex');
}

/**
 * Check if date is within range
 * @param {string|Date} date - Date to check
 * @param {string|Date} startDate - Start date
 * @param {string|Date} endDate - End date
 * @returns {boolean} True if within range
 */
function isDateInRange(date, startDate, endDate) {
    const d = new Date(date);
    const start = new Date(startDate);
    const end = new Date(endDate);

    return d >= start && d <= end;
}

// ===== ATTENDANCE HELPER FUNCTIONS =====

/**
 * Calculate work hours between check-in and check-out times
 * @param {string} checkinTime - Check-in time (HH:MM format)
 * @param {string} checkoutTime - Check-out time (HH:MM format)
 * @returns {number} Work hours (decimal)
 */
function calculateWorkHours(checkinTime, checkoutTime) {
    if (!checkinTime || !checkoutTime) return 0;

    const checkin = new Date(`2000-01-01T${checkinTime}`);
    const checkout = new Date(`2000-01-01T${checkoutTime}`);

    // Handle overnight shifts
    if (checkout < checkin) {
        checkout.setDate(checkout.getDate() + 1);
    }

    const diffMs = checkout - checkin;
    const diffHours = diffMs / (1000 * 60 * 60);

    return Math.round(diffHours * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate overtime hours based on work hours and shift
 * @param {number} workHours - Total work hours
 * @param {string} shiftId - Shift ID (optional)
 * @returns {number} Overtime hours
 */
function calculateOvertime(workHours, shiftId = null) {
    const standardWorkHours = 8; // Standard 8 hours per day
    const overtimeHours = Math.max(0, workHours - standardWorkHours);

    return Math.round(overtimeHours * 100) / 100;
}

/**
 * Validate location for geofencing
 * @param {string} userId - User ID
 * @param {object} location - Location object with lat, lng
 * @returns {Promise<boolean>} True if location is valid
 */
async function validateLocation(userId, location) {
    // This is a simplified implementation
    // In a real system, you would check against user's allowed locations
    if (!location || !location.lat || !location.lng) {
        return false;
    }

    // Example: Check if location is within company premises
    // You would typically store allowed locations in database
    const companyLocation = { lat: 10.762622, lng: 106.660172 }; // Ho Chi Minh City
    const maxDistance = 0.01; // ~1km radius

    const distance = calculateDistance(
        location.lat, location.lng,
        companyLocation.lat, companyLocation.lng
    );

    return distance <= maxDistance;
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 * @param {number} lat1 - Latitude 1
 * @param {number} lng1 - Longitude 1
 * @param {number} lat2 - Latitude 2
 * @param {number} lng2 - Longitude 2
 * @returns {number} Distance in kilometers
 */
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Get attendance status text in Vietnamese
 * @param {string} status - Attendance status
 * @returns {string} Vietnamese status text
 */
function getAttendanceStatusText(status) {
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
function getLeaveTypeText(type) {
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
function getPayrollStatusText(status) {
    const statusMap = {
        'draft': 'Nháp',
        'calculated': 'Đã tính toán',
        'approved': 'Đã phê duyệt',
        'paid': 'Đã thanh toán'
    };
    return statusMap[status] || status;
}

/**
 * Calculate days between two dates
 * @param {string|Date} startDate - Start date
 * @param {string|Date} endDate - End date
 * @returns {number} Number of days
 */
function calculateDaysBetween(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Check if time is within shift hours
 * @param {string} time - Time to check (HH:MM format)
 * @param {string} shiftStart - Shift start time (HH:MM format)
 * @param {string} shiftEnd - Shift end time (HH:MM format)
 * @param {number} gracePeriod - Grace period in minutes
 * @returns {boolean} True if within shift hours
 */
function isTimeWithinShift(time, shiftStart, shiftEnd, gracePeriod = 15) {
    const checkTime = new Date(`2000-01-01T${time}`);
    const startTime = new Date(`2000-01-01T${shiftStart}`);
    const endTime = new Date(`2000-01-01T${shiftEnd}`);

    // Add grace period
    const adjustedStartTime = new Date(startTime.getTime() - gracePeriod * 60000);
    const adjustedEndTime = new Date(endTime.getTime() + gracePeriod * 60000);

    return checkTime >= adjustedStartTime && checkTime <= adjustedEndTime;
}

/**
 * Format time duration in Vietnamese
 * @param {number} hours - Hours (decimal)
 * @returns {string} Formatted duration
 */
function formatDuration(hours) {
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
 * Generate attendance report data
 * @param {Array} records - Attendance records
 * @param {string} fromDate - Start date
 * @param {string} toDate - End date
 * @returns {object} Report summary
 */
function generateAttendanceReport(records, fromDate, toDate) {
    const summary = {
        totalDays: calculateDaysBetween(fromDate, toDate),
        workingDays: records.filter(r => r.status === 'present').length,
        absentDays: records.filter(r => r.status === 'absent').length,
        leaveDays: records.filter(r => r.status === 'leave').length,
        lateDays: records.filter(r => r.status === 'late').length,
        totalWorkHours: records.reduce((sum, r) => sum + (r.workHours || 0), 0),
        totalOvertimeHours: records.reduce((sum, r) => sum + (r.overtimeHours || 0), 0),
        averageWorkHours: 0,
        attendanceRate: 0
    };

    if (summary.workingDays > 0) {
        summary.averageWorkHours = summary.totalWorkHours / summary.workingDays;
    }

    if (summary.totalDays > 0) {
        summary.attendanceRate = (summary.workingDays / summary.totalDays) * 100;
    }

    return summary;
}

module.exports = {
    formatCurrency,
    formatDate,
    formatDateTime,
    generateRandomString,
    calculateProfitMargin,
    isValidVietnamesePhone,
    isValidVietnameseTaxCode,
    parseAmount,
    getTransactionStatusText,
    getUserRoleText,
    calculatePagination,
    sanitizeFilename,
    generateFileHash,
    isDateInRange,
    // Attendance functions
    calculateWorkHours,
    calculateOvertime,
    validateLocation,
    calculateDistance,
    getAttendanceStatusText,
    getLeaveTypeText,
    getPayrollStatusText,
    calculateDaysBetween,
    isTimeWithinShift,
    formatDuration,
    generateAttendanceReport
};









