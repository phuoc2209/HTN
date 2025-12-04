export interface IAttendanceService {
    // Check-in/Check-out operations
    checkIn(userId: string, location?: { lat: number; lng: number }, deviceType?: string): Promise<any>;
    checkOut(userId: string, location?: { lat: number; lng: number }, deviceType?: string): Promise<any>;

    // Attendance records management
    getAttendanceRecords(userId: string, fromDate: string, toDate: string): Promise<any[]>;
    updateAttendanceRecord(recordId: string, data: any, reason: string): Promise<any>;

    // Shift management
    getShifts(): Promise<any[]>;
    createShift(shiftData: any): Promise<any>;
    updateShift(shiftId: string, shiftData: any): Promise<any>;
    deleteShift(shiftId: string): Promise<void>;

    // Leave requests
    createLeaveRequest(userId: string, leaveData: any): Promise<any>;
    approveLeaveRequest(requestId: string, approverId: string): Promise<any>;
    rejectLeaveRequest(requestId: string, approverId: string, reason: string): Promise<any>;

    // Geofencing
    validateLocation(userId: string, location: { lat: number; lng: number }): Promise<boolean>;

    // Overtime calculations
    calculateOvertime(userId: string, date: string): Promise<any>;

    // Compliance checks
    checkCompliance(userId: string, date: string): Promise<any>;
}

export interface AttendanceRecord {
    id: string;
    userId: string;
    date: string;
    checkinTime?: string;
    checkoutTime?: string;
    location?: { lat: number; lng: number };
    deviceType?: string;
    workHours: number;
    overtimeHours: number;
    status: 'present' | 'absent' | 'leave' | 'late' | 'early';
    note?: string;
    otLimitCheck: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Shift {
    id: string;
    name: string;
    startTime: string;
    endTime: string;
    gracePeriod: number; // minutes
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface LeaveRequest {
    id: string;
    userId: string;
    type: 'annual' | 'sick' | 'personal' | 'maternity' | 'paternity';
    startDate: string;
    endDate: string;
    reason: string;
    status: 'pending' | 'approved' | 'rejected';
    approverId?: string;
    approvedAt?: string;
    createdAt: string;
    updatedAt: string;
}

