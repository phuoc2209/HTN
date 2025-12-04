const { Op } = require('sequelize');

class ComplianceService {
    constructor() {
        this.models = null;
    }

    // Check overall compliance for a user
    async checkUserCompliance(userId, fromDate, toDate) {
        try {
            const attendanceRecords = await this.models.AttendanceRecord.findAll({
                where: {
                    userId,
                    date: {
                        [Op.between]: [fromDate, toDate]
                    }
                },
                include: [
                    {
                        model: this.models.shifts,
                        as: 'shift'
                    }
                ]
            });

            const violations = [];
            const warnings = [];

            // Check overtime violations
            const overtimeViolations = await this.checkOvertimeViolations(userId, fromDate, toDate);
            if (overtimeViolations.length > 0) {
                violations.push(...overtimeViolations);
            }

            // Check attendance patterns
            const attendanceViolations = await this.checkAttendancePatterns(attendanceRecords);
            if (attendanceViolations.length > 0) {
                warnings.push(...attendanceViolations);
            }

            // Check leave balance
            const leaveViolations = await this.checkLeaveBalance(userId);
            if (leaveViolations.length > 0) {
                warnings.push(...leaveViolations);
            }

            return {
                userId,
                period: { fromDate, toDate },
                compliant: violations.length === 0,
                violations,
                warnings,
                score: this.calculateComplianceScore(violations, warnings)
            };
        } catch (error) {
            throw new Error(`Failed to check user compliance: ${error.message}`);
        }
    }

    // Check overtime violations
    async checkOvertimeViolations(userId, fromDate, toDate) {
        try {
            const attendanceRecords = await this.models.AttendanceRecord.findAll({
                where: {
                    userId,
                    date: {
                        [Op.between]: [fromDate, toDate]
                    }
                }
            });

            const violations = [];
            let totalOvertimeHours = 0;

            attendanceRecords.forEach(record => {
                totalOvertimeHours += parseFloat(record.overtimeHours || 0);

                // Daily overtime limit (4 hours)
                if (parseFloat(record.overtimeHours || 0) > 4) {
                    violations.push({
                        type: 'DAILY_OVERTIME_LIMIT',
                        date: record.date,
                        message: `Overtime exceeds daily limit: ${record.overtimeHours}h > 4h`,
                        severity: 'HIGH'
                    });
                }
            });

            // Monthly overtime limit (200 hours per year)
            if (totalOvertimeHours > 200) {
                violations.push({
                    type: 'MONTHLY_OVERTIME_LIMIT',
                    message: `Monthly overtime exceeds annual limit: ${totalOvertimeHours.toFixed(2)}h > 200h`,
                    severity: 'CRITICAL'
                });
            }

            return violations;
        } catch (error) {
            throw new Error(`Failed to check overtime violations: ${error.message}`);
        }
    }

    // Check attendance patterns
    async checkAttendancePatterns(attendanceRecords) {
        const warnings = [];

        // Check for consecutive absences
        let consecutiveAbsences = 0;
        let maxConsecutiveAbsences = 0;

        attendanceRecords.forEach(record => {
            if (record.status === 'absent') {
                consecutiveAbsences++;
                maxConsecutiveAbsences = Math.max(maxConsecutiveAbsences, consecutiveAbsences);
            } else {
                consecutiveAbsences = 0;
            }
        });

        if (maxConsecutiveAbsences >= 3) {
            warnings.push({
                type: 'CONSECUTIVE_ABSENCES',
                message: `Employee has ${maxConsecutiveAbsences} consecutive absences`,
                severity: 'MEDIUM'
            });
        }

        // Check for frequent late arrivals
        const lateArrivals = attendanceRecords.filter(record => record.status === 'late').length;
        const totalWorkingDays = attendanceRecords.filter(record => record.status === 'present').length;

        if (totalWorkingDays > 0 && (lateArrivals / totalWorkingDays) > 0.3) {
            warnings.push({
                type: 'FREQUENT_LATE_ARRIVALS',
                message: `Employee is late ${lateArrivals} out of ${totalWorkingDays} working days (${((lateArrivals / totalWorkingDays) * 100).toFixed(1)}%)`,
                severity: 'LOW'
            });
        }

        return warnings;
    }

    // Check leave balance
    async checkLeaveBalance(userId) {
        try {
            const user = await this.models.users.findByPk(userId);
            if (!user) {
                throw new Error('User not found');
            }

            const currentYear = new Date().getFullYear();
            const startOfYear = new Date(currentYear, 0, 1);
            const endOfYear = new Date(currentYear, 11, 31);

            const leaveRequests = await this.models.leave_requests.findAll({
                where: {
                    userId,
                    status: 'approved',
                    startDate: {
                        [Op.between]: [startOfYear.toISOString().split('T')[0], endOfYear.toISOString().split('T')[0]]
                    }
                }
            });

            const totalLeaveDays = leaveRequests.reduce((sum, request) => {
                return sum + parseFloat(request.daysRequested || 0);
            }, 0);

            const warnings = [];

            // Check minimum leave requirement (14 days per year)
            if (totalLeaveDays < 14) {
                warnings.push({
                    type: 'MINIMUM_LEAVE_REQUIREMENT',
                    message: `Employee has only taken ${totalLeaveDays} days leave (minimum 14 days required)`,
                    severity: 'MEDIUM'
                });
            }

            // Check excessive leave usage
            if (totalLeaveDays > 30) {
                warnings.push({
                    type: 'EXCESSIVE_LEAVE_USAGE',
                    message: `Employee has taken ${totalLeaveDays} days leave (exceeds normal limit)`,
                    severity: 'LOW'
                });
            }

            return warnings;
        } catch (error) {
            throw new Error(`Failed to check leave balance: ${error.message}`);
        }
    }

    // Calculate compliance score
    calculateComplianceScore(violations, warnings) {
        let score = 100;

        violations.forEach(violation => {
            switch (violation.severity) {
                case 'CRITICAL':
                    score -= 20;
                    break;
                case 'HIGH':
                    score -= 15;
                    break;
                case 'MEDIUM':
                    score -= 10;
                    break;
                case 'LOW':
                    score -= 5;
                    break;
            }
        });

        warnings.forEach(warning => {
            switch (warning.severity) {
                case 'MEDIUM':
                    score -= 5;
                    break;
                case 'LOW':
                    score -= 2;
                    break;
            }
        });

        return Math.max(0, score);
    }

    // Get compliance dashboard data
    async getComplianceDashboard(fromDate, toDate, departmentId = null) {
        try {
            const whereClause = {};
            if (departmentId) {
                whereClause.department_id = departmentId;
            }

            const users = await this.models.users.findAll({
                where: whereClause,
                include: [
                    {
                        model: this.models.departments,
                        as: 'department',
                        attributes: ['id', 'name']
                    }
                ]
            });

            const complianceData = [];

            for (const user of users) {
                const compliance = await this.checkUserCompliance(user.id, fromDate, toDate);
                complianceData.push({
                    userId: user.id,
                    userName: user.name,
                    department: user.department?.name,
                    ...compliance
                });
            }

            const summary = {
                totalUsers: complianceData.length,
                compliantUsers: complianceData.filter(data => data.compliant).length,
                averageScore: complianceData.length > 0 ? complianceData.reduce((sum, data) => sum + data.score, 0) / complianceData.length : 0,
                criticalViolations: complianceData.reduce((sum, data) =>
                    sum + data.violations.filter(v => v.severity === 'CRITICAL').length, 0),
                highViolations: complianceData.reduce((sum, data) =>
                    sum + data.violations.filter(v => v.severity === 'HIGH').length, 0)
            };

            return {
                complianceData,
                summary,
                period: { fromDate, toDate }
            };
        } catch (error) {
            throw new Error(`Failed to get compliance dashboard: ${error.message}`);
        }
    }

    // Generate compliance report
    async generateComplianceReport(fromDate, toDate, departmentId = null) {
        try {
            const dashboardData = await this.getComplianceDashboard(fromDate, toDate, departmentId);

            const report = {
                generatedAt: new Date().toISOString(),
                period: { fromDate, toDate },
                departmentId,
                summary: dashboardData.summary,
                details: dashboardData.complianceData.map(data => ({
                    userId: data.userId,
                    userName: data.userName,
                    department: data.department,
                    compliant: data.compliant,
                    score: data.score,
                    violations: data.violations.map(v => ({
                        type: v.type,
                        message: v.message,
                        severity: v.severity,
                        date: v.date
                    })),
                    warnings: data.warnings.map(w => ({
                        type: w.type,
                        message: w.message,
                        severity: w.severity
                    }))
                }))
            };

            return report;
        } catch (error) {
            throw new Error(`Failed to generate compliance report: ${error.message}`);
        }
    }

    // Send compliance alerts
    async sendComplianceAlerts() {
        try {
            const today = new Date();
            const fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
            const toDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);

            const dashboardData = await this.getComplianceDashboard(
                fromDate.toISOString().split('T')[0],
                toDate.toISOString().split('T')[0]
            );

            const alerts = [];

            // Check for critical violations
            dashboardData.complianceData.forEach(data => {
                const criticalViolations = data.violations.filter(v => v.severity === 'CRITICAL');
                if (criticalViolations.length > 0) {
                    alerts.push({
                        type: 'CRITICAL_VIOLATION',
                        userId: data.userId,
                        userName: data.userName,
                        violations: criticalViolations,
                        priority: 'HIGH'
                    });
                }
            });

            // Check for low compliance scores
            dashboardData.complianceData.forEach(data => {
                if (data.score < 70) {
                    alerts.push({
                        type: 'LOW_COMPLIANCE_SCORE',
                        userId: data.userId,
                        userName: data.userName,
                        score: data.score,
                        priority: 'MEDIUM'
                    });
                }
            });

            return {
                alerts,
                totalAlerts: alerts.length,
                criticalAlerts: alerts.filter(a => a.priority === 'HIGH').length
            };
        } catch (error) {
            throw new Error(`Failed to send compliance alerts: ${error.message}`);
        }
    }
}

module.exports = ComplianceService;
