module.exports = (models) => {
    const calculate = async ({ month, year }) => { return { month, year, ok: true }; };
    const getSummary = async ({ month, year }) => { return []; };
    return { calculate, getSummary };
};

const { Op } = require('sequelize');
const models = require('../models/init-models');

class PayrollService {
    constructor() {
        this.models = models;
    }

    // Calculate monthly payroll
    async calculateMonthlyPayroll(userId, month, year) {
        try {
            // Get attendance records for the month
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0);

            const attendanceRecords = await this.models.AttendanceRecord.findAll({
                where: {
                    userId,
                    date: {
                        [Op.between]: [startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]]
                    }
                }
            });

            // Get user information
            const user = await this.models.User.findByPk(userId);
            if (!user) {
                throw new Error('User not found');
            }

            // Calculate base salary (assuming monthly)
            const baseSalary = user.baseSalary || 0;

            // Calculate overtime amount
            const totalOvertimeHours = attendanceRecords.reduce((sum, record) => {
                return sum + (record.overtimeHours || 0);
            }, 0);

            const overtimeRate = user.overtimeRate || 1.5; // 1.5x normal rate
            const hourlyRate = baseSalary / 160; // Assuming 160 working hours per month
            const overtimeAmount = totalOvertimeHours * hourlyRate * overtimeRate;

            // Calculate allowances
            const allowances = {
                transport: user.transportAllowance || 0,
                meal: user.mealAllowance || 0,
                other: 0
            };

            // Calculate deductions
            const deductions = {
                late: this.calculateLateDeductions(attendanceRecords, hourlyRate),
                absent: this.calculateAbsentDeductions(attendanceRecords, hourlyRate),
                other: 0
            };

            // Calculate tax and insurance
            const grossPay = baseSalary + overtimeAmount + Object.values(allowances).reduce((sum, val) => sum + val, 0);
            const taxAmount = this.calculateTax(grossPay);
            const insuranceAmount = this.calculateInsurance(grossPay);

            const totalDeductions = Object.values(deductions).reduce((sum, val) => sum + val, 0) + taxAmount + insuranceAmount;
            const netPay = grossPay - totalDeductions;

            const payrollData = {
                userId,
                month,
                year,
                baseSalary,
                overtimeAmount,
                allowances,
                deductions,
                taxAmount,
                insuranceAmount,
                totalPay: netPay,
                status: 'calculated'
            };

            // Check if payroll record already exists
            const existingRecord = await this.models.PayrollRecord.findOne({
                where: {
                    userId,
                    month,
                    year
                }
            });

            if (existingRecord) {
                await existingRecord.update(payrollData);
                return existingRecord;
            } else {
                const newRecord = await this.models.PayrollRecord.create(payrollData);
                return newRecord;
            }
        } catch (error) {
            throw new Error(`Failed to calculate payroll: ${error.message}`);
        }
    }

    // Calculate late deductions
    calculateLateDeductions(attendanceRecords, hourlyRate) {
        let totalLateMinutes = 0;

        attendanceRecords.forEach(record => {
            if (record.status === 'late' && record.checkinTime) {
                // Calculate late minutes (simplified)
                const lateMinutes = 30; // This should be calculated based on shift start time
                totalLateMinutes += lateMinutes;
            }
        });

        return (totalLateMinutes / 60) * hourlyRate;
    }

    // Calculate absent deductions
    calculateAbsentDeductions(attendanceRecords, hourlyRate) {
        const absentDays = attendanceRecords.filter(record => record.status === 'absent').length;
        return absentDays * 8 * hourlyRate; // Assuming 8 hours per day
    }

    // Calculate tax (simplified Vietnamese tax calculation)
    calculateTax(grossPay) {
        if (grossPay <= 5000000) return 0;
        if (grossPay <= 10000000) return (grossPay - 5000000) * 0.05;
        if (grossPay <= 18000000) return 250000 + (grossPay - 10000000) * 0.1;
        if (grossPay <= 32000000) return 1050000 + (grossPay - 18000000) * 0.15;
        if (grossPay <= 52000000) return 3150000 + (grossPay - 32000000) * 0.2;
        if (grossPay <= 80000000) return 7150000 + (grossPay - 52000000) * 0.25;
        return 13150000 + (grossPay - 80000000) * 0.3;
    }

    // Calculate insurance (simplified Vietnamese insurance calculation)
    calculateInsurance(grossPay) {
        const socialInsurance = grossPay * 0.08; // 8% social insurance
        const healthInsurance = grossPay * 0.015; // 1.5% health insurance
        const unemploymentInsurance = grossPay * 0.01; // 1% unemployment insurance

        return socialInsurance + healthInsurance + unemploymentInsurance;
    }

    // Get payroll records
    async getPayrollRecords(userId, fromDate, toDate) {
        try {
            const records = await this.models.PayrollRecord.findAll({
                where: {
                    userId,
                    createdAt: {
                        [Op.between]: [fromDate, toDate]
                    }
                },
                include: [
                    {
                        model: this.models.User,
                        as: 'user',
                        attributes: ['id', 'name', 'email', 'employeeCode']
                    }
                ],
                order: [['year', 'DESC'], ['month', 'DESC']]
            });

            return records;
        } catch (error) {
            throw new Error(`Failed to get payroll records: ${error.message}`);
        }
    }

    // Create payroll record
    async createPayrollRecord(payrollData) {
        try {
            const record = await this.models.PayrollRecord.create(payrollData);
            return record;
        } catch (error) {
            throw new Error(`Failed to create payroll record: ${error.message}`);
        }
    }

    // Update payroll record
    async updatePayrollRecord(recordId, payrollData) {
        try {
            const record = await this.models.PayrollRecord.findByPk(recordId);
            if (!record) {
                throw new Error('Payroll record not found');
            }

            await record.update(payrollData);
            return record;
        } catch (error) {
            throw new Error(`Failed to update payroll record: ${error.message}`);
        }
    }

    // Check labor law compliance
    async checkLaborLawCompliance(userId, month, year) {
        try {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0);

            const attendanceRecords = await this.models.AttendanceRecord.findAll({
                where: {
                    userId,
                    date: {
                        [Op.between]: [startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]]
                    }
                }
            });

            const totalOvertimeHours = attendanceRecords.reduce((sum, record) => {
                return sum + (record.overtimeHours || 0);
            }, 0);

            const violations = [];

            // Check monthly overtime limit (200 hours per year)
            if (totalOvertimeHours > 200) {
                violations.push('Monthly overtime exceeds annual limit');
            }

            // Check daily overtime limit (4 hours per day)
            const dailyOvertimeViolations = attendanceRecords.filter(record =>
                record.overtimeHours > 4
            ).length;

            if (dailyOvertimeViolations > 0) {
                violations.push(`${dailyOvertimeViolations} days with overtime exceeding 4 hours`);
            }

            return {
                compliant: violations.length === 0,
                violations,
                totalOvertimeHours,
                monthlyLimit: 200,
                dailyLimit: 4
            };
        } catch (error) {
            throw new Error(`Failed to check labor law compliance: ${error.message}`);
        }
    }

    // Generate payroll report
    async generatePayrollReport(month, year, departmentId = null) {
        try {
            const whereClause = {
                month,
                year
            };

            if (departmentId) {
                whereClause['$user.departmentId$'] = departmentId;
            }

            const records = await this.models.PayrollRecord.findAll({
                where: whereClause,
                include: [
                    {
                        model: this.models.User,
                        as: 'user',
                        attributes: ['id', 'name', 'email', 'employeeCode', 'departmentId'],
                        include: [
                            {
                                model: this.models.Department,
                                as: 'department',
                                attributes: ['id', 'name']
                            }
                        ]
                    }
                ],
                order: [['totalPay', 'DESC']]
            });

            const summary = {
                totalEmployees: records.length,
                totalGrossPay: records.reduce((sum, record) => sum + record.baseSalary + record.overtimeAmount, 0),
                totalOvertimeAmount: records.reduce((sum, record) => sum + record.overtimeAmount, 0),
                totalTaxAmount: records.reduce((sum, record) => sum + record.taxAmount, 0),
                totalInsuranceAmount: records.reduce((sum, record) => sum + record.insuranceAmount, 0),
                totalNetPay: records.reduce((sum, record) => sum + record.totalPay, 0)
            };

            return {
                records,
                summary,
                month,
                year
            };
        } catch (error) {
            throw new Error(`Failed to generate payroll report: ${error.message}`);
        }
    }

    // Sync with accounting system
    async syncWithAccountingSystem(payrollData) {
        try {
            // This would integrate with external accounting systems like Dynamic NAV
            // For now, just log the sync attempt
            console.log('Syncing payroll data with accounting system:', payrollData);

            return {
                success: true,
                message: 'Payroll data synced with accounting system',
                syncId: `sync_${Date.now()}`
            };
        } catch (error) {
            throw new Error(`Failed to sync with accounting system: ${error.message}`);
        }
    }

    // Sync with bank API
    async syncWithBankAPI(payrollData) {
        try {
            // This would integrate with bank APIs for salary payments
            // For now, just log the sync attempt
            console.log('Syncing payroll data with bank API:', payrollData);

            return {
                success: true,
                message: 'Payroll data synced with bank API',
                transactionId: `txn_${Date.now()}`
            };
        } catch (error) {
            throw new Error(`Failed to sync with bank API: ${error.message}`);
        }
    }
}

module.exports = PayrollService;

