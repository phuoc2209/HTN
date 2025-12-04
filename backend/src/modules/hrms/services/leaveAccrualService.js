const { Op } = require('sequelize');

module.exports = (models) => {
    const User = models.users || models.User;
    const LeaveType = models.leave_types || models.LeaveType;
    const LeaveRequest = models.leave_requests || models.LeaveRequest;

    /**
     * Calculate annual leave entitlement based on company policy
     * @param {Object} user - User object
     * @param {Object} leaveType - Leave type object
     * @returns {number} - Number of days entitled
     */
    const calculateAnnualEntitlement = (user, leaveType) => {
        // Default entitlement from leave type
        let entitlement = leaveType.maxDays || 12;

        // Pro-rata calculation for new employees
        if (user.hire_date) {
            const hireDate = new Date(user.hire_date);
            const currentYear = new Date().getFullYear();
            const yearStart = new Date(currentYear, 0, 1);

            // If hired this year, calculate pro-rata
            if (hireDate.getFullYear() === currentYear) {
                const daysInYear = 365;
                const daysWorked = Math.floor((new Date() - hireDate) / (1000 * 60 * 60 * 24));
                entitlement = Math.round((entitlement / daysInYear) * daysWorked);
            }
        }

        // Additional days based on seniority (example: +1 day per 5 years)
        if (user.hire_date) {
            const yearsOfService = Math.floor((new Date() - new Date(user.hire_date)) / (1000 * 60 * 60 * 24 * 365));
            const bonusDays = Math.floor(yearsOfService / 5);
            entitlement += bonusDays;
        }

        return Math.max(0, entitlement);
    };

    /**
     * Accrue leave for a specific user and leave type
     * @param {number} userId - User ID
     * @param {string} leaveTypeCode - Leave type code
     * @returns {Object} - Accrual result
     */
    const accrueLeaveForUser = async (userId, leaveTypeCode) => {
        try {
            const user = await User.findByPk(userId);
            if (!user) {
                return { success: false, message: 'User not found' };
            }

            const leaveType = await LeaveType.findOne({ where: { type: leaveTypeCode } });
            if (!leaveType || !leaveType.accrualEnabled) {
                return { success: false, message: 'Leave type not found or accrual not enabled' };
            }

            const entitlement = calculateAnnualEntitlement(user, leaveType);

            return {
                success: true,
                userId,
                leaveType: leaveTypeCode,
                entitlement,
                message: `Accrued ${entitlement} days of ${leaveType.name}`
            };
        } catch (error) {
            console.error('Error accruing leave for user:', error);
            return { success: false, message: error.message };
        }
    };

    /**
     * Accrue leave for all active employees
     * @returns {Array} - Array of accrual results
     */
    const accrueLeaveForAllEmployees = async () => {
        try {
            // Get all active employees
            const activeEmployees = await User.findAll({
                where: {
                    employment_status: 'active'
                }
            });

            // Get all leave types with accrual enabled
            const leaveTypes = await LeaveType.findAll({
                where: {
                    accrualEnabled: true
                }
            });

            const results = [];

            for (const employee of activeEmployees) {
                for (const leaveType of leaveTypes) {
                    const result = await accrueLeaveForUser(employee.id, leaveType.type);
                    results.push(result);
                }
            }

            return results;
        } catch (error) {
            console.error('Error accruing leave for all employees:', error);
            return [];
        }
    };

    /**
     * Get leave balance for a user
     * @param {number} userId - User ID
     * @param {string} leaveTypeCode - Leave type code
     * @returns {Object} - Balance information
     */
    const getLeaveBalance = async (userId, leaveTypeCode) => {
        try {
            const user = await User.findByPk(userId);
            if (!user) {
                return { success: false, message: 'User not found' };
            }

            const leaveType = await LeaveType.findOne({ where: { type: leaveTypeCode } });
            if (!leaveType) {
                return { success: false, message: 'Leave type not found' };
            }

            // Calculate entitlement
            const entitlement = calculateAnnualEntitlement(user, leaveType);

            // Get current year's approved leave requests
            const currentYear = new Date().getFullYear();
            const yearStart = new Date(currentYear, 0, 1);
            const yearEnd = new Date(currentYear, 11, 31);

            const approvedLeaves = await LeaveRequest.findAll({
                where: {
                    userId,
                    type: leaveTypeCode,
                    status: 'approved',
                    startDate: {
                        [Op.between]: [yearStart, yearEnd]
                    }
                }
            });

            const used = approvedLeaves.reduce((sum, leave) => {
                return sum + (parseFloat(leave.daysRequested) || 0);
            }, 0);

            const remaining = Math.max(0, entitlement - used);

            return {
                success: true,
                userId,
                leaveType: leaveTypeCode,
                leaveTypeName: leaveType.name,
                entitlement,
                used,
                remaining,
                year: currentYear
            };
        } catch (error) {
            console.error('Error getting leave balance:', error);
            return { success: false, message: error.message };
        }
    };

    /**
     * Get all leave balances for a user
     * @param {number} userId - User ID
     * @returns {Array} - Array of balance information
     */
    const getAllLeaveBalances = async (userId) => {
        try {
            const leaveTypes = await LeaveType.findAll();
            const balances = [];

            for (const leaveType of leaveTypes) {
                const balance = await getLeaveBalance(userId, leaveType.type);
                if (balance.success) {
                    balances.push(balance);
                }
            }

            return balances;
        } catch (error) {
            console.error('Error getting all leave balances:', error);
            return [];
        }
    };

    /**
     * Cron job function to run at the start of each year
     * This should be called by a scheduler (e.g., node-cron)
     */
    const annualLeaveAccrual = async () => {
        console.log('Starting annual leave accrual...');
        const results = await accrueLeaveForAllEmployees();
        const successful = results.filter(r => r.success).length;
        const failed = results.filter(r => !r.success).length;
        console.log(`Annual leave accrual completed. Successful: ${successful}, Failed: ${failed}`);
        return results;
    };

    return {
        calculateAnnualEntitlement,
        accrueLeaveForUser,
        accrueLeaveForAllEmployees,
        getLeaveBalance,
        getAllLeaveBalances,
        annualLeaveAccrual
    };
};
