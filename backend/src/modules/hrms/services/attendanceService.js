module.exports = (models) => {
    const checkin = async (payload) => { return { success: true }; };
    const checkout = async (payload) => { return { success: true }; };
    return { checkin, checkout };
};

const { Op } = require('sequelize');
const { validateLocation, calculateWorkHours, calculateOvertime } = require('../../../utils/helpers');

class AttendanceService {
    constructor() {
        // Models will be injected from controller
    }

    // Set models from request context
    setModels(models) {
        this.models = models;
    }

    // Check-in functionality
    async checkIn(userId, location = null, deviceType = 'web') {
        try {
            const today = new Date().toISOString().split('T')[0];

            // Check if already checked in today
            const existingRecord = await this.models.AttendanceRecord.findOne({
                where: {
                    userId,
                    date: today
                }
            });

            if (existingRecord && existingRecord.checkinTime) {
                throw new Error('Already checked in today');
            }

            // Validate location if provided
            if (location) {
                const isValidLocation = await validateLocation(userId, location);
                if (!isValidLocation) {
                    throw new Error('Check-in location is not within allowed area');
                }
            }

            const checkinTime = new Date().toTimeString().split(' ')[0];

            if (existingRecord) {
                await existingRecord.update({
                    checkinTime,
                    location: location ? JSON.stringify(location) : null,
                    deviceType,
                    status: 'present'
                });
                return existingRecord;
            } else {
                const newRecord = await this.models.AttendanceRecord.create({
                    userId,
                    date: today,
                    checkinTime,
                    location: location ? JSON.stringify(location) : null,
                    deviceType,
                    status: 'present'
                });
                return newRecord;
            }
        } catch (error) {
            throw new Error(`Check-in failed: ${error.message}`);
        }
    }

    // Check-out functionality
    async checkOut(userId, location = null, deviceType = 'web') {
        try {
            const today = new Date().toISOString().split('T')[0];

            const record = await this.models.AttendanceRecord.findOne({
                where: {
                    userId,
                    date: today,
                    checkinTime: { [Op.ne]: null }
                }
            });

            if (!record) {
                throw new Error('No check-in record found for today');
            }

            if (record.checkoutTime) {
                throw new Error('Already checked out today');
            }

            const checkoutTime = new Date().toTimeString().split(' ')[0];

            // Calculate work hours and overtime
            const workHours = calculateWorkHours(record.checkinTime, checkoutTime);
            const overtimeHours = calculateOvertime(workHours, record.shiftId);

            await record.update({
                checkoutTime,
                workHours,
                overtimeHours,
                location: location ? JSON.stringify(location) : record.location,
                deviceType
            });

            return record;
        } catch (error) {
            throw new Error(`Check-out failed: ${error.message}`);
        }
    }

    // Get attendance records
    async getAttendanceRecords(userId, fromDate, toDate) {
        try {
            const records = await this.models.AttendanceRecord.findAll({
                where: {
                    userId,
                    date: {
                        [Op.between]: [fromDate, toDate]
                    }
                },
                include: [
                    {
                        model: this.models.User,
                        as: 'user',
                        attributes: ['id', 'name', 'email']
                    },
                    {
                        model: this.models.Shift,
                        as: 'shift',
                        attributes: ['id', 'name', 'startTime', 'endTime']
                    }
                ],
                order: [['date', 'DESC']]
            });

            return records;
        } catch (error) {
            throw new Error(`Failed to get attendance records: ${error.message}`);
        }
    }

    // Update attendance record (admin function)
    async updateAttendanceRecord(recordId, data, reason, adminId) {
        try {
            const record = await this.models.AttendanceRecord.findByPk(recordId);
            if (!record) {
                throw new Error('Attendance record not found');
            }

            // Log the change for audit
            await this.models.AuditLog.create({
                userId: adminId,
                action: 'UPDATE_ATTENDANCE',
                targetTable: 'attendance_records',
                targetId: recordId,
                oldValue: JSON.stringify(record.toJSON()),
                newValue: JSON.stringify(data),
                timestamp: new Date()
            });

            await record.update(data);
            return record;
        } catch (error) {
            throw new Error(`Failed to update attendance record: ${error.message}`);
        }
    }

    // Shift management
    async getShifts() {
        try {
            console.log('🔍 AttendanceService.getShifts called');
            console.log('🔍 this.models:', this.models);

            const shifts = await this.models.Shift.findAll({
                where: { is_active: true },
                include: [
                    {
                        model: this.models.Department,
                        as: 'department',
                        attributes: ['id', 'name']
                    }
                ],
                order: [['start_time', 'ASC']]
            });

            console.log('🔍 Found shifts:', shifts.length);

            return shifts;
        } catch (error) {
            throw new Error(`Failed to get shifts: ${error.message}`);
        }
    }

    async createShift(shiftData) {
        try {
            const shift = await this.models.Shift.create(shiftData);
            return shift;
        } catch (error) {
            throw new Error(`Failed to create shift: ${error.message}`);
        }
    }

    async updateShift(shiftId, shiftData) {
        try {
            const shift = await this.models.Shift.findByPk(shiftId);
            if (!shift) {
                throw new Error('Shift not found');
            }

            await shift.update(shiftData);
            return shift;
        } catch (error) {
            throw new Error(`Failed to update shift: ${error.message}`);
        }
    }

    async deleteShift(shiftId) {
        try {
            const shift = await this.models.Shift.findByPk(shiftId);
            if (!shift) {
                throw new Error('Shift not found');
            }

            await shift.update({ isActive: false });
            return { message: 'Shift deactivated successfully' };
        } catch (error) {
            throw new Error(`Failed to delete shift: ${error.message}`);
        }
    }

    // Leave request management
    async createLeaveRequest(userId, leaveData) {
        try {
            const leaveRequest = await this.models.LeaveRequest.create({
                userId,
                ...leaveData
            });

            return leaveRequest;
        } catch (error) {
            throw new Error(`Failed to create leave request: ${error.message}`);
        }
    }

    async approveLeaveRequest(requestId, approverId) {
        try {
            const request = await this.models.LeaveRequest.findByPk(requestId);
            if (!request) {
                throw new Error('Leave request not found');
            }

            await request.update({
                status: 'approved',
                approverId,
                approvedAt: new Date()
            });

            return request;
        } catch (error) {
            throw new Error(`Failed to approve leave request: ${error.message}`);
        }
    }

    async rejectLeaveRequest(requestId, approverId, reason) {
        try {
            const request = await this.models.LeaveRequest.findByPk(requestId);
            if (!request) {
                throw new Error('Leave request not found');
            }

            await request.update({
                status: 'rejected',
                approverId,
                rejectionReason: reason,
                approvedAt: new Date()
            });

            return request;
        } catch (error) {
            throw new Error(`Failed to reject leave request: ${error.message}`);
        }
    }

    // Compliance checks
    async checkCompliance(userId, date) {
        try {
            const record = await this.models.AttendanceRecord.findOne({
                where: {
                    userId,
                    date
                },
                include: [
                    {
                        model: this.models.Shift,
                        as: 'shift'
                    }
                ]
            });

            if (!record) {
                return { compliant: true, warnings: [] };
            }

            const warnings = [];

            // Check overtime limits
            if (record.overtimeHours > 4) {
                warnings.push('Overtime exceeds daily limit (4 hours)');
            }

            // Check late arrival
            if (record.checkinTime && record.shift) {
                const checkinTime = new Date(`2000-01-01T${record.checkinTime}`);
                const shiftStartTime = new Date(`2000-01-01T${record.shift.startTime}`);
                const gracePeriod = record.shift.gracePeriod * 60000; // Convert to milliseconds

                if (checkinTime > new Date(shiftStartTime.getTime() + gracePeriod)) {
                    warnings.push('Late arrival detected');
                }
            }

            return {
                compliant: warnings.length === 0,
                warnings,
                record
            };
        } catch (error) {
            throw new Error(`Failed to check compliance: ${error.message}`);
        }
    }

    // Get current attendance status for a user
    async getCurrentStatus(userId) {
        try {
            console.log('🔍 AttendanceService.getCurrentStatus called for userId:', userId);

            const today = new Date().toISOString().split('T')[0];

            const record = await this.models.AttendanceRecord.findOne({
                where: {
                    userId,
                    date: today
                }
            });

            const status = {
                checkedIn: !!record?.checkinTime,
                checkedOut: !!record?.checkoutTime,
                checkinTime: record?.checkinTime,
                checkoutTime: record?.checkoutTime,
                workHours: record?.workHours || 0,
                overtimeHours: record?.overtimeHours || 0,
                status: record?.status || 'absent'
            };

            console.log('🔍 Current status:', status);
            return status;
        } catch (error) {
            console.error('🔍 Error in getCurrentStatus:', error);
            throw new Error(`Failed to get current status: ${error.message}`);
        }
    }
}

module.exports = AttendanceService;
