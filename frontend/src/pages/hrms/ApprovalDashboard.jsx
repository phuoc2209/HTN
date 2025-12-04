import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';

const ApprovalDashboard = () => {
    const [adjustmentRequests, setAdjustmentRequests] = useState([]);
    const [leaveEarlyRequests, setLeaveEarlyRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, approved, rejected
    const [activeTab, setActiveTab] = useState('adjustment'); // adjustment, leave_early

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const [adjRes, leaveRes] = await Promise.all([
                api.get('/hrms/timesheets/adjustment-requests').catch(() => ({ data: [] })),
                api.get('/hrms/leave-early-requests').catch(() => ({ data: [] }))
            ]);

            setAdjustmentRequests(adjRes.data?.data || adjRes.data || []);
            setLeaveEarlyRequests(leaveRes.data?.data || leaveRes.data || []);
        } catch (error) {
            console.error('Error fetching requests:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApproveAdjustment = async (id) => {
        if (!confirm('Phê duyệt yêu cầu này?')) return;
        try {
            await api.post(`/hrms/timesheets/adjustment-requests/${id}/approve`);
            alert('Đã phê duyệt!');
            fetchRequests();
        } catch (error) {
            console.error('Error approving:', error);
            alert('Lỗi phê duyệt!');
        }
    };

    const handleRejectAdjustment = async (id) => {
        const reason = prompt('Lý do từ chối:');
        if (!reason) return;
        try {
            await api.post(`/hrms/timesheets/adjustment-requests/${id}/reject`, { reason });
            alert('Đã từ chối!');
            fetchRequests();
        } catch (error) {
            console.error('Error rejecting:', error);
            alert('Lỗi từ chối!');
        }
    };

    const handleApproveLeaveEarly = async (id) => {
        if (!confirm('Phê duyệt yêu cầu này?')) return;
        try {
            await api.post(`/hrms/leave-early-requests/${id}/approve`);
            alert('Đã phê duyệt!');
            fetchRequests();
        } catch (error) {
            console.error('Error approving:', error);
            alert('Lỗi phê duyệt!');
        }
    };

    const handleRejectLeaveEarly = async (id) => {
        const reason = prompt('Lý do từ chối:');
        if (!reason) return;
        try {
            await api.post(`/hrms/leave-early-requests/${id}/reject`, { rejection_reason: reason });
            alert('Đã từ chối!');
            fetchRequests();
        } catch (error) {
            console.error('Error rejecting:', error);
            alert('Lỗi từ chối!');
        }
    };

    const filteredAdjustmentRequests = adjustmentRequests.filter(req =>
        filter === 'all' || req.status === filter
    );

    const filteredLeaveEarlyRequests = leaveEarlyRequests.filter(req =>
        filter === 'all' || req.status === filter
    );

    const pendingAdjustmentCount = adjustmentRequests.filter(r => r.status === 'pending').length;
    const pendingLeaveEarlyCount = leaveEarlyRequests.filter(r => r.status === 'pending').length;

    const statusColors = {
        pending: 'bg-yellow-100 text-yellow-800',
        approved: 'bg-green-100 text-green-800',
        rejected: 'bg-red-100 text-red-800'
    };

    const statusLabels = {
        pending: 'Chờ duyệt',
        approved: 'Đã duyệt',
        rejected: 'Từ chối'
    };

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    ✅ Phê duyệt yêu cầu
                </h1>
                <p className="text-gray-500 mt-1">Quản lý và phê duyệt các yêu cầu từ nhân viên</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="card p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Chờ duyệt</p>
                            <h3 className="text-3xl font-bold text-gray-900">
                                {pendingAdjustmentCount + pendingLeaveEarlyCount}
                            </h3>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl">
                            ⏳
                        </div>
                    </div>
                </div>
                <div className="card p-6 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Chỉnh sửa công</p>
                            <h3 className="text-3xl font-bold text-gray-900">{pendingAdjustmentCount}</h3>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl">
                            ✏️
                        </div>
                    </div>
                </div>
                <div className="card p-6 bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Đi muộn/Về sớm</p>
                            <h3 className="text-3xl font-bold text-gray-900">{pendingLeaveEarlyCount}</h3>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl">
                            🕐
                        </div>
                    </div>
                </div>
                <div className="card p-6 bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Tổng yêu cầu</p>
                            <h3 className="text-3xl font-bold text-gray-900">
                                {adjustmentRequests.length + leaveEarlyRequests.length}
                            </h3>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl">
                            📋
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="card p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex gap-2">
                        <button
                            onClick={() => setActiveTab('adjustment')}
                            className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'adjustment'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            ✏️ Chỉnh sửa công ({pendingAdjustmentCount})
                        </button>
                        <button
                            onClick={() => setActiveTab('leave_early')}
                            className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'leave_early'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            🕐 Đi muộn/Về sớm ({pendingLeaveEarlyCount})
                        </button>
                    </div>

                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="all">Tất cả</option>
                        <option value="pending">Chờ duyệt</option>
                        <option value="approved">Đã duyệt</option>
                        <option value="rejected">Từ chối</option>
                    </select>
                </div>

                {loading ? (
                    <div className="text-center py-12 text-gray-500">Đang tải...</div>
                ) : (
                    <div className="space-y-3">
                        {activeTab === 'adjustment' && (
                            filteredAdjustmentRequests.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">Không có yêu cầu nào</div>
                            ) : (
                                filteredAdjustmentRequests.map(req => (
                                    <div key={req.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="font-medium text-gray-900">
                                                        {req.employee?.name || req.user?.name || `User #${req.userId || req.user_id}`}
                                                    </span>
                                                    <span className={`px-2 py-0.5 text-xs rounded-full ${statusColors[req.status]}`}>
                                                        {statusLabels[req.status]}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600 mb-1">
                                                    📅 Ngày: {new Date(req.date).toLocaleDateString('vi-VN')}
                                                </p>
                                                <p className="text-sm text-gray-600 mb-1">
                                                    🕐 Check-in: {req.requestedCheckin || req.requested_checkin || 'N/A'} | Check-out: {req.requestedCheckout || req.requested_checkout || 'N/A'}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    💬 {req.reason}
                                                </p>
                                            </div>
                                            {req.status === 'pending' && (
                                                <div className="flex gap-2 ml-4">
                                                    <button
                                                        onClick={() => handleApproveAdjustment(req.id)}
                                                        className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm"
                                                    >
                                                        ✓ Duyệt
                                                    </button>
                                                    <button
                                                        onClick={() => handleRejectAdjustment(req.id)}
                                                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm"
                                                    >
                                                        ✗ Từ chối
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )
                        )}

                        {activeTab === 'leave_early' && (
                            filteredLeaveEarlyRequests.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">Không có yêu cầu nào</div>
                            ) : (
                                filteredLeaveEarlyRequests.map(req => (
                                    <div key={req.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="font-medium text-gray-900">
                                                        {req.employee?.name || `User #${req.user_id}`}
                                                    </span>
                                                    <span className={`px-2 py-0.5 text-xs rounded-full ${statusColors[req.status]}`}>
                                                        {statusLabels[req.status]}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600 mb-1">
                                                    {req.request_type === 'late_arrival' ? '🕐 Đi muộn' : '🏃 Về sớm'}
                                                </p>
                                                <p className="text-sm text-gray-600 mb-1">
                                                    📅 Ngày: {new Date(req.request_date).toLocaleDateString('vi-VN')}
                                                </p>
                                                <p className="text-sm text-gray-600 mb-1">
                                                    ⏰ Thời gian: {req.planned_time}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    💬 {req.reason}
                                                </p>
                                            </div>
                                            {req.status === 'pending' && (
                                                <div className="flex gap-2 ml-4">
                                                    <button
                                                        onClick={() => handleApproveLeaveEarly(req.id)}
                                                        className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm"
                                                    >
                                                        ✓ Duyệt
                                                    </button>
                                                    <button
                                                        onClick={() => handleRejectLeaveEarly(req.id)}
                                                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm"
                                                    >
                                                        ✗ Từ chối
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ApprovalDashboard;
