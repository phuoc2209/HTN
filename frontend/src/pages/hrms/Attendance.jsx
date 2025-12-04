import React, { useState, useEffect, useMemo } from 'react';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip
} from 'recharts';
import CheckInOut from '../../components/attendance/CheckInOut';
import { useAttendance } from '../../hooks/useAttendance';
import EditModal from '../../components/shared/EditModal';
import LeaveEarlyRequestModal from '../../components/hrms/LeaveEarlyRequestModal';
import { api } from '../../lib/api';

const Attendance = () => {
    const {
        attendanceRecords,
        currentStatus,
        checkIn,
        checkOut
    } = useAttendance();

    const [location, setLocation] = useState('');
    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
    const [showLeaveEarlyModal, setShowLeaveEarlyModal] = useState(false);
    const [leaveEarlyRequests, setLeaveEarlyRequests] = useState([]);
    const [selectedRecord, setSelectedRecord] = useState(null);

    useEffect(() => {
        const today = new Date().toISOString().split('T')[0];
        const todayRecord = attendanceRecords.find(record =>
            record.date === today && record.checkinTime && !record.checkoutTime
        );
        setIsCheckedIn(!!todayRecord);
    }, [attendanceRecords]);

    useEffect(() => {
        fetchLeaveEarlyRequests();
    }, []);

    const fetchLeaveEarlyRequests = async () => {
        try {
            const response = await api.get('/hrms/leave-early-requests/my');
            setLeaveEarlyRequests(response.data?.data || []);
        } catch (error) {
            console.error('Error fetching leave early requests:', error);
        }
    };

    const totalWorkHours = useMemo(
        () => attendanceRecords.reduce((sum, record) => sum + (parseFloat(record.workHours) || 0), 0),
        [attendanceRecords]
    );

    const totalOvertime = useMemo(
        () => attendanceRecords.reduce((sum, record) => sum + (parseFloat(record.overtimeHours) || 0), 0),
        [attendanceRecords]
    );

    const presentDays = attendanceRecords.filter(record => record.status === 'present').length;
    const leaveDays = attendanceRecords.filter(record => record.status === 'leave').length;

    const weeklyChartData = useMemo(() => {
        return [...attendanceRecords]
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(-7)
            .map(record => ({
                date: new Date(record.date).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit' }),
                hours: parseFloat(record.workHours) || 0,
                overtime: parseFloat(record.overtimeHours) || 0
            }));
    }, [attendanceRecords]);

    const summaryCards = [
        {
            title: 'Tổng giờ làm',
            value: `${totalWorkHours.toFixed(1)}h`,
            subtitle: '7 ngày gần nhất',
            icon: '⏱️',
            gradient: 'from-blue-50 to-blue-100',
            border: 'border-blue-200'
        },
        {
            title: 'Tăng ca',
            value: `${totalOvertime.toFixed(1)}h`,
            subtitle: 'So với tuần trước +8%',
            icon: '🔥',
            gradient: 'from-orange-50 to-orange-100',
            border: 'border-orange-200'
        },
        {
            title: 'Ngày làm việc',
            value: presentDays,
            subtitle: 'Có mặt trong tuần',
            icon: '✅',
            gradient: 'from-green-50 to-emerald-100',
            border: 'border-green-200'
        },
        {
            title: 'Ngày nghỉ',
            value: leaveDays,
            subtitle: 'Bao gồm nghỉ phép/OT',
            icon: '🌤️',
            gradient: 'from-purple-50 to-purple-100',
            border: 'border-purple-200'
        }
    ];

    const handleCheckIn = async (data) => {
        try {
            await checkIn(data);
            setIsCheckedIn(true);
        } catch (error) {
            console.error('Lỗi check-in:', error);
        }
    };

    const handleCheckOut = async (data) => {
        try {
            await checkOut(data);
            setIsCheckedIn(false);
        } catch (error) {
            console.error('Lỗi check-out:', error);
        }
    };

    const handleRequestAdjustment = async (data) => {
        try {
            await api.post('/hrms/timesheets/adjustment-requests', {
                date: data.date,
                reason: data.reason,
                requestedCheckIn: data.requestedCheckIn,
                requestedCheckOut: data.requestedCheckOut
            });
            setShowAdjustmentModal(false);
            alert('Yêu cầu điều chỉnh đã được gửi!');
        } catch (error) {
            console.error('Error requesting adjustment:', error);
            alert('Lỗi gửi yêu cầu điều chỉnh!');
        }
    };

    const adjustmentFields = [
        { name: 'date', label: 'Ngày', type: 'date', required: true },
        { name: 'requestedCheckIn', label: 'Giờ vào đề xuất', type: 'time' },
        { name: 'requestedCheckOut', label: 'Giờ ra đề xuất', type: 'time' },
        { name: 'reason', label: 'Lý do', type: 'textarea', required: true, fullWidth: true }
    ];

    const todayInfoCard = (
        <div className="card p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">Thông tin hôm nay</h3>
                    <p className="text-sm text-gray-500">
                        {new Date().toLocaleDateString('vi-VN', {
                            weekday: 'long',
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric'
                        })}
                    </p>
                </div>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${isCheckedIn ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                    {isCheckedIn ? 'Đã check-in' : 'Chưa check-in'}
                </span>
            </div>

            {currentStatus ? (
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
                        <p className="text-xs text-gray-500 mb-1">Giờ vào</p>
                        <p className="font-mono text-lg font-semibold text-gray-900">
                            {currentStatus.checkinTime ? currentStatus.checkinTime.substring(0, 8) : '--:--:--'}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
                        <p className="text-xs text-gray-500 mb-1">Giờ ra</p>
                        <p className="font-mono text-lg font-semibold text-gray-900">
                            {currentStatus.checkoutTime ? currentStatus.checkoutTime.substring(0, 8) : '--:--:--'}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
                        <p className="text-xs text-gray-500 mb-1">Giờ làm</p>
                        <p className="text-2xl font-bold text-blue-600">
                            {parseFloat(currentStatus.workHours || 0).toFixed(2)}h
                        </p>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-blue-100">
                        <p className="text-xs text-gray-500 mb-1">Tăng ca</p>
                        <p className="text-2xl font-bold text-orange-500">
                            {parseFloat(currentStatus.overtimeHours || 0).toFixed(2)}h
                        </p>
                    </div>
                </div>
            ) : (
                <div className="text-center py-6 text-sm text-gray-500">
                    Chưa có dữ liệu chấm công hôm nay
                </div>
            )}
        </div>
    );

    const latestRecords = attendanceRecords
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);

    return (
        <div className="p-6 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    ⏰ Trung tâm chấm công
                </h1>
                <p className="text-gray-500 text-lg">
                    Đồng bộ phong cách giao diện với module giao dịch – sinh động, trực quan và tập trung vào số liệu.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {summaryCards.map((card) => (
                    <div
                        key={card.title}
                        className={`card p-5 bg-gradient-to-br ${card.gradient} border ${card.border} hover:shadow-xl transition`}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="text-sm text-gray-500">{card.title}</p>
                                <h3 className="text-2xl font-bold text-gray-900">{card.value}</h3>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-xl">
                                {card.icon}
                            </div>
                        </div>
                        <p className="text-xs text-gray-500">{card.subtitle}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 card p-6 bg-gradient-to-br from-white to-gray-50">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Hiệu suất chấm công 7 ngày</h3>
                            <p className="text-sm text-gray-500">Tổng hợp giờ làm & tăng ca gần nhất</p>
                        </div>
                        <span className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full font-medium">
                            Cập nhật: {new Date().toLocaleTimeString('vi-VN')}
                        </span>
                    </div>

                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={weeklyChartData}>
                            <defs>
                                <linearGradient id="hoursGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.05} />
                                </linearGradient>
                                <linearGradient id="otGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#F97316" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#F97316" stopOpacity={0.05} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="date" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" tickFormatter={(value) => `${value}h`} />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }}
                                labelStyle={{ color: '#0f172a', fontWeight: 600 }}
                            />
                            <Area
                                type="monotone"
                                dataKey="hours"
                                name="Giờ làm"
                                stroke="#2563eb"
                                fill="url(#hoursGradient)"
                                strokeWidth={3}
                            />
                            <Area
                                type="monotone"
                                dataKey="overtime"
                                name="Giờ tăng ca"
                                stroke="#ea580c"
                                fill="url(#otGradient)"
                                strokeWidth={3}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="space-y-6">
                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowLeaveEarlyModal(true)}
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:shadow-lg transition font-medium"
                        >
                            📝 Xin đi muộn / về sớm
                        </button>
                        <button
                            onClick={() => setShowAdjustmentModal(true)}
                            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:shadow-lg transition font-medium"
                        >
                            ✏️ Yêu cầu chỉnh sửa công
                        </button>
                    </div>

                    {/* Pending Leave Early Requests */}
                    {leaveEarlyRequests.filter(r => r.status === 'pending').length > 0 && (
                        <div className="card p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                🕐 Yêu cầu đang chờ ({leaveEarlyRequests.filter(r => r.status === 'pending').length})
                            </h3>
                            <div className="space-y-3">
                                {leaveEarlyRequests
                                    .filter(r => r.status === 'pending')
                                    .map(request => (
                                        <div key={request.id} className="border border-yellow-200 bg-yellow-50 rounded-lg p-4">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="font-medium text-gray-900">
                                                            {request.request_type === 'late_arrival' ? '🕐 Đi muộn' : '🏃 Về sớm'}
                                                        </span>
                                                        <span className="text-sm text-gray-600">
                                                            {new Date(request.request_date).toLocaleDateString('vi-VN')}
                                                        </span>
                                                        <span className="px-2 py-0.5 bg-yellow-200 text-yellow-800 text-xs rounded-full">
                                                            Chờ duyệt
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-600 mb-1">
                                                        Thời gian: {request.planned_time}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {request.reason}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}

                    {todayInfoCard}

                    <CheckInOut
                        onCheckIn={handleCheckIn}
                        onCheckOut={handleCheckOut}
                        isCheckedIn={isCheckedIn}
                        location={location}
                        onLocationChange={setLocation}
                    />
                </div>
            </div>

            <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">Nhật ký chấm công gần đây</h3>
                        <p className="text-sm text-gray-500">Theo dõi chi tiết 10 lượt gần nhất</p>
                    </div>
                    <span className="text-sm text-gray-500">{latestRecords.length} bản ghi</span>
                </div>

                {latestRecords.length === 0 ? (
                    <div className="text-center text-gray-400 py-10">
                        <p>Chưa có dữ liệu để hiển thị</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Ngày</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Giờ vào</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Giờ ra</th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Giờ làm</th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Tăng ca</th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Trạng thái</th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {latestRecords.map((record) => {
                                    const workHours = parseFloat(record.workHours) || 0;
                                    const overtimeHours = parseFloat(record.overtimeHours) || 0;
                                    const formatTime = (time) => (time ? time.substring(0, 8) : '--:--:--');
                                    return (
                                        <tr key={record.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {new Date(record.date).toLocaleDateString('vi-VN', {
                                                    weekday: 'short',
                                                    day: '2-digit',
                                                    month: '2-digit'
                                                })}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 font-mono">
                                                {formatTime(record.checkinTime)}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 font-mono">
                                                {formatTime(record.checkoutTime)}
                                            </td>
                                            <td className="px-4 py-3 text-center text-sm font-semibold text-blue-600">
                                                {workHours.toFixed(2)}h
                                            </td>
                                            <td className="px-4 py-3 text-center text-sm font-semibold text-orange-500">
                                                {overtimeHours.toFixed(2)}h
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${record.status === 'present'
                                                    ? 'bg-green-100 text-green-700'
                                                    : record.status === 'leave'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : record.status === 'late'
                                                            ? 'bg-yellow-100 text-yellow-700'
                                                            : record.status === 'absent'
                                                                ? 'bg-red-100 text-red-700'
                                                                : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {record.status === 'present' && 'Có mặt'}
                                                    {record.status === 'leave' && 'Nghỉ phép'}
                                                    {record.status === 'late' && 'Đi muộn'}
                                                    {record.status === 'absent' && 'Vắng mặt'}
                                                    {!['present', 'leave', 'late', 'absent'].includes(record.status) && record.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <button
                                                    onClick={() => {
                                                        setSelectedRecord(record);
                                                        setShowAdjustmentModal(true);
                                                    }}
                                                    className="text-blue-600 hover:text-blue-900 text-sm"
                                                >
                                                    Yêu cầu chỉnh sửa
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <LeaveEarlyRequestModal
                isOpen={showLeaveEarlyModal}
                onClose={() => setShowLeaveEarlyModal(false)}
                onSuccess={fetchLeaveEarlyRequests}
            />

            <EditModal
                isOpen={showAdjustmentModal}
                onClose={() => setShowAdjustmentModal(false)}
                onSave={handleRequestAdjustment}
                title="Yêu cầu điều chỉnh công"
                data={selectedRecord || {}}
                fields={adjustmentFields}
            />
        </div >
    );
};

export default Attendance;










