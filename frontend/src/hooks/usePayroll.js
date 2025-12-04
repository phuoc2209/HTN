import { useState, useEffect } from 'react';
import { api } from '../lib/api';

export const usePayroll = () => {
    const [payrollData, setPayrollData] = useState({
        totalEmployees: 0,
        calculatedCount: 0,
        pendingCount: 0,
        totalCost: 0
    });
    const [payrollRecords, setPayrollRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchPayrollData = async (month, year) => {
        try {
            setLoading(true);
            setError(null);

            const params = {};
            if (month) params.month = month;
            if (year) params.year = year;

            const response = await api.get('/hrms/payroll/summary', { params });
            const data = response.data || response;

            setPayrollData({
                totalEmployees: data.totalEmployees || 0,
                calculatedCount: data.calculatedCount || 0,
                pendingCount: data.pendingCount || 0,
                totalCost: data.totalCost || 0
            });
        } catch (err) {
            console.error('Failed to fetch payroll data:', err);
            setError(err.response?.data?.message || 'Không thể tải dữ liệu lương');
        } finally {
            setLoading(false);
        }
    };

    const fetchPayrollRecords = async (month, year) => {
        try {
            setLoading(true);
            setError(null);

            const params = {};
            if (month) params.month = month;
            if (year) params.year = year;

            const response = await api.get('/hrms/payroll/records', { params });
            const data = response.data || response;

            setPayrollRecords(Array.isArray(data) ? data : (data.data || []));
        } catch (err) {
            console.error('Failed to fetch payroll records:', err);
            setError(err.response?.data?.message || 'Không thể tải bản ghi lương');
            setPayrollRecords([]);
        } finally {
            setLoading(false);
        }
    };

    const calculatePayroll = async (data) => {
        try {
            setLoading(true);
            setError(null);

            const response = await api.post('/hrms/payroll/calculate', data);

            // Refresh data after calculation
            await fetchPayrollData(data.month, data.year);
            await fetchPayrollRecords(data.month, data.year);

            return response.data || response;
        } catch (err) {
            console.error('Failed to calculate payroll:', err);
            setError(err.response?.data?.message || 'Không thể tính lương');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const exportPayroll = async (data) => {
        try {
            setLoading(true);
            setError(null);

            const response = await api.get('/hrms/payroll/export', {
                params: data,
                responseType: 'blob'
            });

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `payroll_${data.month}_${data.year}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            return response;
        } catch (err) {
            console.error('Failed to export payroll:', err);
            setError(err.response?.data?.message || 'Không thể xuất báo cáo lương');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updatePayrollStatus = async (id, status) => {
        try {
            setLoading(true);
            setError(null);

            const response = await api.put(`/hrms/payroll/${id}/status`, { status });

            // Refresh records after update
            await fetchPayrollRecords();

            return response.data || response;
        } catch (err) {
            console.error('Failed to update payroll status:', err);
            setError(err.response?.data?.message || 'Không thể cập nhật trạng thái');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth() + 1;
        const currentYear = currentDate.getFullYear();

        fetchPayrollData(currentMonth, currentYear);
        fetchPayrollRecords(currentMonth, currentYear);
    }, []);

    return {
        payrollData,
        payrollRecords,
        loading,
        error,
        calculatePayroll,
        exportPayroll,
        updatePayrollStatus,
        fetchPayrollData,
        fetchPayrollRecords
    };
};
