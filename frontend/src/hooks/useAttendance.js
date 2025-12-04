import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const defaultSummary = {
    totalRecords: 0,
    presentCount: 0,
    absentCount: 0,
    leaveCount: 0,
    lateCount: 0,
    totalWorkHours: 0,
    totalOvertimeHours: 0,
    attendanceRate: 0
};

const downloadBlob = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
};

export const useAttendance = () => {
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [currentStatus, setCurrentStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const [complianceViolations, setComplianceViolations] = useState([]);

    const hasRecords = useMemo(() => attendanceRecords.length > 0, [attendanceRecords]);

    const withLoading = async (fn) => {
        setLoading(true);
        try {
            return await fn();
        } finally {
            setLoading(false);
        }
    };

    const fetchAttendanceRecords = (params = {}) => withLoading(async () => {
        const response = await api.get('/hrms/timesheets', { params });
        setAttendanceRecords(Array.isArray(response.data) ? response.data : []);
    });

    const fetchShifts = async () => {
        try {
            const response = await api.get('/hrms/shifts');
            setShifts(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Lỗi lấy danh sách ca:', error);
            setShifts([]);
        }
    };

    const fetchDepartments = async () => {
        try {
            const response = await api.get('/departments');
            setDepartments(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Lỗi lấy danh sách phòng ban:', error);
            setDepartments([]);
        }
    };

    const fetchLeaveTypes = async () => {
        try {
            const response = await api.get('/hrms/leaves/types');
            setLeaveTypes(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Lỗi lấy loại nghỉ phép:', error);
            setLeaveTypes([]);
        }
    };

    const fetchLeaveRequests = async () => {
        try {
            const response = await api.get('/hrms/leaves/requests');
            setLeaveRequests(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Lỗi lấy danh sách đơn xin nghỉ:', error);
            setLeaveRequests([]);
        }
    };

    const checkIn = async (payload) => {
        const response = await api.post('/hrms/timesheets/checkin', payload);
        await fetchAttendanceRecords();
        return response.data;
    };

    const checkOut = async (payload) => {
        const response = await api.post('/hrms/timesheets/checkout', payload);
        await fetchAttendanceRecords();
        return response.data;
    };

    const createShift = async (payload) => {
        const response = await api.post('/hrms/shifts', payload);
        await fetchShifts();
        return response.data;
    };

    const updateShift = async (id, payload) => {
        const response = await api.put(`/hrms/shifts/${id}`, payload);
        await fetchShifts();
        return response.data;
    };

    const deleteShift = async (id) => {
        await api.delete(`/hrms/shifts/${id}`);
        await fetchShifts();
    };

    const createLeaveRequest = async (payload) => {
        const response = await api.post('/hrms/leaves/requests', payload);
        await Promise.all([fetchLeaveRequests(), fetchAttendanceRecords()]);
        return response.data;
    };

    const updateLeaveRequest = async (id, payload) => {
        const response = await api.put(`/hrms/leaves/requests/${id}`, payload);
        await fetchLeaveRequests();
        return response.data;
    };

    const fetchCurrentStatus = async () => {
        try {
            const response = await api.get('/hrms/timesheets/today');
            setCurrentStatus(response.data);
        } catch (error) {
            console.error('Lỗi lấy trạng thái hiện tại:', error);
        }
    };

    const fetchComplianceAlerts = async () => {
        try {
            const response = await api.get('/hrms/compliance/alerts');
            const data = response.data;
            if (Array.isArray(data)) {
                setComplianceViolations(data);
            } else if (Array.isArray(data?.alerts)) {
                setComplianceViolations(data.alerts);
            } else {
                setComplianceViolations([]);
            }
        } catch (error) {
            console.error('Lỗi lấy cảnh báo tuân thủ:', error);
            setComplianceViolations([]);
        }
    };

    const resolveViolation = async (violationId) => {
        setComplianceViolations((prev) =>
            prev.map((violation) =>
                violation.id === violationId ? { ...violation, resolved: true } : violation
            )
        );
        return Promise.resolve();
    };

    const fetchSummary = async (params = {}) => {
        try {
            const response = await api.get('/hrms/timesheets/summary', { params });
            return response.data || defaultSummary;
        } catch (error) {
            console.error('Lỗi lấy summary:', error);
            return defaultSummary;
        }
    };

    const exportAttendance = async (params = {}) => {
        try {
            const response = await api.get('/hrms/timesheets/export', {
                params,
                responseType: 'blob'
            });
            downloadBlob(
                new Blob([response.data]),
                `attendance_${params.type || 'report'}_${new Date().toISOString().split('T')[0]}.xlsx`
            );
        } catch (error) {
            console.error('Lỗi xuất báo cáo attendance:', error);
            throw error;
        }
    };

    useEffect(() => {
        fetchAttendanceRecords();
        fetchShifts();
        fetchDepartments();
        fetchLeaveTypes();
        fetchLeaveRequests();
        fetchCurrentStatus();
        fetchComplianceAlerts();
    }, []);

    return {
        attendanceRecords,
        shifts,
        departments,
        leaveRequests,
        leaveTypes,
        currentStatus,
        loading,
        hasRecords,
        checkIn,
        checkOut,
        createShift,
        updateShift,
        deleteShift,
        createLeaveRequest,
        updateLeaveRequest,
        fetchAttendanceRecords,
        fetchShifts,
        fetchDepartments,
        fetchLeaveRequests,
        fetchLeaveTypes,
        fetchCurrentStatus,
        fetchSummary,
        exportAttendance,
        complianceViolations,
        resolveViolation,
        fetchComplianceAlerts
    };
};












