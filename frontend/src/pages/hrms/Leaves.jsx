
import React, { useState, useEffect, useMemo } from 'react';
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from 'recharts';
import Button from '../../components/shared/UI/Button';
import DataTable from '../../components/shared/DataTable';
import LeaveRequestManager from '../../components/attendance/LeaveRequestManager';
import { api } from '../../lib/api';
import { formatDate, getLeaveTypeText } from '../../lib/utils';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';

const LeavesPage = () => {
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [leaveBalances, setLeaveBalances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');
    const [dateRange, setDateRange] = useState({
        from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        to: new Date().toISOString().split('T')[0]
    });
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingRequest, setEditingRequest] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchLeaveRequests();
        fetchLeaveBalances();
    }, [dateRange]);

    const fetchLeaveRequests = async () => {
        try {
            setLoading(true);
            const response = await api.get('/hrms/leaves/requests', {
                params: {
                    fromDate: dateRange.from,
                    toDate: dateRange.to
                }
            });
            const data = response.data || response;
            setLeaveRequests(Array.isArray(data) ? data : (data.data || []));
        } catch (error) {
            setError('Có lỗi xảy ra khi tải danh sách yêu cầu nghỉ phép');
            console.error('Error fetching leave requests:', error);
            setLeaveRequests([]);
        } finally {
            setLoading(false);
        }
    };

    const handleDateRangeChange = (field, value) => {
        setDateRange(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const fetchLeaveBalances = async () => {
        try {
            const response = await api.get('/hrms/leaves/balance');
            const data = response.data?.data || response.data || [];
            setLeaveBalances(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching balances:', error);
            setLeaveBalances([]);
        }
    };

    const handleRefresh = () => {
        fetchLeaveRequests();
        fetchLeaveBalances();
    };

    const handleApprove = async (id) => {
        try {
            await api.post(`/hrms/leaves/requests/${id}/approve`);
            fetchLeaveRequests();
            alert('Đã duyệt yêu cầu nghỉ phép!');
        } catch (error) {
            console.error('Error approving request:', error);
            alert('Lỗi duyệt yêu cầu!');
        }
    };

    const handleReject = async (id) => {
        const reason = prompt('Nhập lý do từ chối:');
        if (!reason) return;

        try {
            await api.post(`/hrms/leaves/requests/${id}/reject`, { rejectionReason: reason });
            fetchLeaveRequests();
            alert('Đã từ chối yêu cầu!');
        } catch (error) {
            console.error('Error rejecting request:', error);
            alert('Lỗi từ chối yêu cầu!');
        }
    };

    const handleEdit = (request) => {
        setEditingRequest(request);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/leaves/requests/${editingRequest.id}`, data);
            setShowEditModal(false);
            fetchLeaveRequests();
            alert('Cập nhật yêu cầu thành công!');
        } catch (error) {
            console.error('Error updating request:', error);
            alert('Lỗi cập nhật yêu cầu!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/leaves/requests/${deletingId}`);
            setShowDeleteModal(false);
            fetchLeaveRequests();
            alert('Xóa yêu cầu thành công!');
        } catch (error) {
            console.error('Error deleting request:', error);
            alert('Lỗi xóa yêu cầu!');
        }
    };

    const leaveFields = [
        {
            name: 'type', label: 'Loại nghỉ', type: 'select', required: true, options: [
                { value: 'annual', label: 'Nghỉ phép năm' },
                { value: 'sick', label: 'Nghỉ ốm' },
                { value: 'personal', label: 'Nghỉ cá nhân' },
                { value: 'unpaid', label: 'Nghỉ không lương' }
            ]
        },
        { name: 'startDate', label: 'Ngày bắt đầu', type: 'date', required: true },
        { name: 'endDate', label: 'Ngày kết thúc', type: 'date', required: true },
        { name: 'reason', label: 'Lý do', type: 'textarea', required: true, fullWidth: true }
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'approved':
                return 'bg-green-100 text-green-800';
            case 'rejected':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'pending':
                return 'Chờ duyệt';
            case 'approved':
                return 'Đã duyệt';
            case 'rejected':
                return 'Từ chối';
            default:
                return status;
        }
    };

    const filteredRequests = useMemo(() => (
        leaveRequests.filter(request => (filter === 'all' ? true : request.status === filter))
    ), [leaveRequests, filter]);

    const columns = [
        {
            key: 'type',
            title: 'Loại nghỉ',
            render: (value) => (
                <span className="font-medium text-gray-800">
                    {getLeaveTypeText(value)}
                </span>
            )
        },
        {
            key: 'user',
            title: 'Nhân viên',
            render: (value, row) => (
                <span className="text-gray-700">
                    {value?.name || row.employee?.name || 'N/A'}
                </span>
            )
        },
        {
            key: 'startDate',
            title: 'Ngày bắt đầu',
            render: (value) => (
                <span className="text-gray-600">
                    {formatDate(value)}
                </span>
            )
        },
        {
            key: 'endDate',
            title: 'Ngày kết thúc',
            render: (value) => (
                <span className="text-gray-600">
                    {formatDate(value)}
                </span>
            )
        },
        {
            key: 'daysRequested',
            title: 'Số ngày',
            render: (value) => (
                <span className="text-blue-600 font-medium">
                    {value || 0} ngày
                </span>
            )
        },
        {
            key: 'status',
            title: 'Trạng thái',
            render: (value) => (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(value)}`}>
                    {getStatusText(value)}
                </span>
            )
        },
        {
            key: 'reason',
            title: 'Lý do',
            render: (value) => (
                <span className="text-gray-600 text-sm" title={value}>
                    {value && value.length > 50 ? `${value.substring(0, 50)}...` : value || '-'}
                </span>
            )
        },
        {
            key: 'actions',
            title: 'Thao tác',
            render: (_, row) => (
                <div className="flex gap-2">
                    {row.status === 'pending' && (
                        <>
                            <button
                                onClick={() => handleApprove(row.id)}
                                className="px-2 py-1 text-xs text-green-600 hover:text-green-900 hover:bg-green-50 rounded"
                            >
                                Duyệt
                            </button>
                            <button
                                onClick={() => handleReject(row.id)}
                                className="px-2 py-1 text-xs text-red-600 hover:text-red-900 hover:bg-red-50 rounded"
                            >
                                Từ chối
                            </button>
                        </>
                    )}
                </div>
            )
        }
    ];

    const calculateStatistics = () => {
        const stats = {
            total: leaveRequests.length,
            pending: leaveRequests.filter(r => r.status === 'pending').length,
            approved: leaveRequests.filter(r => r.status === 'approved').length,
            rejected: leaveRequests.filter(r => r.status === 'rejected').length,
            totalDays: leaveRequests.reduce((sum, r) => sum + (r.daysRequested || 0), 0),
            approvedDays: leaveRequests
                .filter(r => r.status === 'approved')
                .reduce((sum, r) => sum + (r.daysRequested || 0), 0)
        };

        stats.approvalRate = stats.total > 0 ?
            ((stats.approved / stats.total) * 100).toFixed(1) : 0;

        return stats;
    };

    const statistics = calculateStatistics();

    const statusDistribution = useMemo(() => ([
        { name: 'Chờ duyệt', value: statistics.pending, color: '#facc15' },
        { name: 'Đã duyệt', value: statistics.approved, color: '#22c55e' },
        { name: 'Từ chối', value: statistics.rejected, color: '#ef4444' }
    ]), [statistics.pending, statistics.approved, statistics.rejected]);

    const monthlyUsage = useMemo(() => {
        const map = new Map();
        leaveRequests.forEach((request) => {
            const month = new Date(request.startDate || request.createdAt).toLocaleDateString('vi-VN', { month: '2-digit' });
            map.set(month, (map.get(month) || 0) + (request.daysRequested || 0));
        });
        return Array.from(map.entries()).sort().map(([month, days]) => ({ month: `T${month}`, days }));
    }, [leaveRequests]);

    return (
        <div className="p-6 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-500 to-orange-500 bg-clip-text text-transparent">
                    🏝️ Trung tâm nghỉ phép
                </h1>
                <p className="text-lg text-gray-500">
                    Trình bày lại theo phong cách dashboard của module giao dịch – nhiều màu sắc, nhiều biểu đồ và các thẻ thông tin.
                </p>
                <Button
                    onClick={handleRefresh}
                    className="bg-gradient-to-r from-rose-500 to-orange-500 text-white px-6"
                >
                    Làm mới dữ liệu
                </Button>
            </div>

            {/* Leave Balance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {leaveBalances.map((balance) => {
                    const typeLabels = {
                        annual: { name: 'Phép năm', icon: '🏖️', color: 'from-blue-50 to-blue-100', border: 'border-blue-200' },
                        sick: { name: 'Phép bệnh', icon: '🤒', color: 'from-red-50 to-red-100', border: 'border-red-200' },
                        personal: { name: 'Phép cá nhân', icon: '👤', color: 'from-purple-50 to-purple-100', border: 'border-purple-200' },
                        unpaid: { name: 'Không lương', icon: '💼', color: 'from-gray-50 to-gray-100', border: 'border-gray-200' }
                    };
                    const typeInfo = typeLabels[balance.leaveType] || { name: balance.leaveType, icon: '📋', color: 'from-gray-50 to-gray-100', border: 'border-gray-200' };
                    const remaining = balance.remainingDays || (balance.totalDays - balance.usedDays - (balance.pendingDays || 0));

                    return (
                        <div key={balance.id} className={`card p-5 bg-gradient ${typeInfo.color} border ${typeInfo.border}`}>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm text-gray-600 font-medium">{typeInfo.name}</span>
                                <span className="text-2xl">{typeInfo.icon}</span>
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-baseline gap-2">
                                    <h3 className="text-3xl font-bold text-gray-900">{remaining.toFixed(1)}</h3>
                                    <span className="text-sm text-gray-500">/ {balance.totalDays} ngày</span>
                                </div>
                                <div className="text-xs text-gray-500">
                                    Đã dùng: {balance.usedDays || 0} | Chờ: {balance.pendingDays || 0}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Tổng yêu cầu', value: statistics.total, color: 'from-blue-50 to-blue-100', border: 'border-blue-200', icon: '📄' },
                    { label: 'Chờ duyệt', value: statistics.pending, color: 'from-yellow-50 to-yellow-100', border: 'border-yellow-200', icon: '⏳' },
                    { label: 'Đã duyệt', value: statistics.approved, color: 'from-green-50 to-green-100', border: 'border-green-200', icon: '✅' },
                    { label: 'Ngày nghỉ duyệt', value: statistics.approvedDays, color: 'from-purple-50 to-purple-100', border: 'border-purple-200', icon: '📆' }
                ].map((card) => (
                    <div key={card.label} className={`card p-5 bg-gradient ${card.color} border ${card.border}`}>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-gray-500">{card.label}</span>
                            <span className="text-xl">{card.icon}</span>
                        </div>
                        <h3 className="text-3xl font-bold text-gray-900">{card.value}</h3>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="card p-6 xl:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Tình hình cấp phép theo tháng</h3>
                            <p className="text-sm text-gray-500">Tổng số ngày nghỉ mỗi tháng</p>
                        </div>
                        <span className="text-sm text-rose-600 bg-rose-50 px-3 py-1 rounded-full font-medium">
                            {statistics.approvalRate}% duyệt
                        </span>
                    </div>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={monthlyUsage}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="month" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }} />
                            <Bar dataKey="days" fill="url(#leaveGradient)" radius={[8, 8, 0, 0]} />
                            <defs>
                                <linearGradient id="leaveGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#f97316" stopOpacity={0.2} />
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Phân bổ trạng thái</h3>
                    <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                            <Pie
                                data={statusDistribution}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={90}
                                paddingAngle={3}
                            >
                                {statusDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 space-y-2">
                        {statusDistribution.map((item) => (
                            <div key={item.name} className="flex items-center justify-between text-sm">
                                <div className="flex items-center space-x-2">
                                    <span className="inline-block w-3 h-3 rounded-full" style={{ background: item.color }}></span>
                                    <span>{item.name}</span>
                                </div>
                                <span className="font-semibold text-gray-900">{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="card p-6">
                <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Bộ lọc nâng cao</h3>
                    <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                            <label className="text-sm text-gray-500">Từ ngày</label>
                            <input
                                type="date"
                                value={dateRange.from}
                                onChange={(e) => handleDateRangeChange('from', e.target.value)}
                                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-rose-400"
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <label className="text-sm text-gray-500">Đến ngày</label>
                            <input
                                type="date"
                                value={dateRange.to}
                                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-rose-400"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-3">
                    {[
                        { key: 'all', label: `Tất cả (${statistics.total})` },
                        { key: 'pending', label: `Chờ duyệt (${statistics.pending})` },
                        { key: 'approved', label: `Đã duyệt (${statistics.approved})` },
                        { key: 'rejected', label: `Từ chối (${statistics.rejected})` }
                    ].map((item) => (
                        <button
                            key={item.key}
                            onClick={() => setFilter(item.key)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition ${filter === item.key
                                ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>


            <div className="card">
                <div className="p-6 border-b">
                    <h3 className="text-lg font-semibold text-gray-900">Danh sách yêu cầu nghỉ phép</h3>
                    <p className="text-sm text-gray-500">Trình bày theo bảng tổng hợp với phong cách mới</p>
                </div>

                <div className="p-6">
                    {loading ? (
                        <div className="flex justify-center items-center h-48">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500"></div>
                        </div>
                    ) : (
                        <DataTable
                            data={filteredRequests}
                            columns={columns}
                            selectable={true}
                            emptyMessage="Không có yêu cầu nào trong khoảng thời gian này"
                        />
                    )}
                </div>
            </div>

            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdate}
                title="Sửa yêu cầu nghỉ phép"
                data={editingRequest}
                fields={leaveFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa yêu cầu nghỉ phép"
                message="Bạn có chắc chắn muốn xóa yêu cầu này?"
            />
        </div>
    );
};

export default LeavesPage;

