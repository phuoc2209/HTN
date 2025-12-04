import React, { useEffect, useMemo, useState } from 'react';
import Button from '../../components/shared/UI/Button';
import { useAttendance } from '../../hooks/useAttendance';
import { usePayroll } from '../../hooks/usePayroll';
import { useTicket } from '../../hooks/useTicket';

const reportTypes = [
    { value: 'attendance', label: 'Báo cáo chấm công' },
    { value: 'overtime', label: 'Báo cáo tăng ca' },
    { value: 'leave', label: 'Báo cáo nghỉ phép' },
    { value: 'payroll', label: 'Báo cáo lương' },
    { value: 'compliance', label: 'Báo cáo tuân thủ' },
    { value: 'ticket', label: 'Báo cáo tickets' }
];

const quickCards = [
    { key: 'totalRecords', label: 'Tổng bản ghi', color: 'bg-blue-50 text-blue-900', sub: 'text-blue-800' },
    { key: 'presentCount', label: 'Có mặt', color: 'bg-green-50 text-green-900', sub: 'text-green-800' },
    { key: 'absentCount', label: 'Vắng mặt', color: 'bg-red-50 text-red-900', sub: 'text-red-800' },
    { key: 'attendanceRate', label: 'Tỷ lệ điểm danh', color: 'bg-yellow-50 text-yellow-900', sub: 'text-yellow-800', suffix: '%' }
];

const secondaryCards = [
    { key: 'totalWorkHours', label: 'Giờ làm', color: 'bg-purple-50 text-purple-900', sub: 'text-purple-800', suffix: 'h' },
    { key: 'totalOvertimeHours', label: 'Tăng ca', color: 'bg-orange-50 text-orange-900', sub: 'text-orange-800', suffix: 'h' },
    { key: 'leaveCount', label: 'Nghỉ phép', color: 'bg-teal-50 text-teal-900', sub: 'text-teal-800' }
];

const AttendanceReports = () => {
    const [selectedReport, setSelectedReport] = useState('');
    const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
    const [loading, setLoading] = useState(false);
    const [summary, setSummary] = useState({});

    const { fetchSummary, exportAttendance } = useAttendance();
    const { exportPayroll } = usePayroll();
    const { exportTickets } = useTicket();

    const isRangeValid = useMemo(() => Boolean(dateRange.startDate && dateRange.endDate), [dateRange]);

    const loadSummary = async () => {
        if (!isRangeValid) {
            setSummary({});
            return;
        }
        try {
            const data = await fetchSummary({
                fromDate: dateRange.startDate,
                toDate: dateRange.endDate
            });
            setSummary(data || {});
        } catch (error) {
            console.error('Lỗi tải báo cáo nhanh:', error);
            setSummary({});
        }
    };

    useEffect(() => {
        loadSummary();
    }, [dateRange.startDate, dateRange.endDate]);

    const handleExport = async () => {
        if (!selectedReport) {
            alert('Vui lòng chọn loại báo cáo');
            return;
        }
        if (!isRangeValid && selectedReport !== 'payroll') {
            alert('Vui lòng chọn khoảng thời gian hợp lệ');
            return;
        }

        try {
            setLoading(true);
            if (['attendance', 'overtime', 'leave', 'compliance'].includes(selectedReport)) {
                await exportAttendance({
                    type: selectedReport,
                    fromDate: dateRange.startDate,
                    toDate: dateRange.endDate
                });
            } else if (selectedReport === 'payroll') {
                const currentDate = new Date();
                await exportPayroll({
                    month: currentDate.getMonth() + 1,
                    year: currentDate.getFullYear()
                });
            } else if (selectedReport === 'ticket') {
                await exportTickets({
                    fromDate: dateRange.startDate,
                    toDate: dateRange.endDate
                });
            }
            alert('Xuất báo cáo thành công!');
        } catch (error) {
            console.error('Lỗi xuất báo cáo:', error);
            alert('Lỗi xuất báo cáo: ' + (error?.message || 'Không xác định'));
        } finally {
            setLoading(false);
        }
    };

    const handleDateChange = (field) => (event) => {
        setDateRange(prev => ({ ...prev, [field]: event.target.value }));
    };

    const handleReportChange = (event) => {
        setSelectedReport(event.target.value);
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Báo cáo chấm công</h1>
                        <p className="text-gray-500">Lựa chọn loại báo cáo và khoảng thời gian để xuất dữ liệu chi tiết.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Loại báo cáo</label>
                        <select
                            value={selectedReport}
                            onChange={handleReportChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Chọn loại báo cáo</option>
                            {reportTypes.map(type => (
                                <option key={type.value} value={type.value}>{type.label}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Từ ngày</label>
                        <input
                            type="date"
                            value={dateRange.startDate}
                            onChange={handleDateChange('startDate')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Đến ngày</label>
                        <input
                            type="date"
                            value={dateRange.endDate}
                            onChange={handleDateChange('endDate')}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="flex items-end">
                        <Button
                            onClick={handleExport}
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md"
                        >
                            {loading ? 'Đang xuất...' : 'Xuất báo cáo'}
                        </Button>
                    </div>
                </div>
            </div>

            {isRangeValid && summary && Object.keys(summary).length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-lg font-semibold mb-4">Báo cáo nhanh</h2>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {quickCards.map(card => (
                            <div key={card.key} className={`${card.color} p-4 rounded-lg`}>
                                <h3 className={`text-sm font-medium ${card.sub}`}>{card.label}</h3>
                                <p className="text-2xl font-bold">
                                    {summary[card.key] !== undefined ? `${summary[card.key]}${card.suffix || ''}` : '-'}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        {secondaryCards.map(card => (
                            <div key={card.key} className={`${card.color} p-4 rounded-lg`}>
                                <h3 className={`text-sm font-medium ${card.sub}`}>{card.label}</h3>
                                <p className="text-2xl font-bold">
                                    {summary[card.key] !== undefined ? `${summary[card.key]}${card.suffix || ''}` : '-'}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceReports;










