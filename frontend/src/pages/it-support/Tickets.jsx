import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';

const Tickets = () => {
    const [tickets, setTickets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [filters, setFilters] = useState({
        status: '',
        priority: '',
        category_id: '',
        search: ''
    });
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0
    });

    const [newTicket, setNewTicket] = useState({
        title: '',
        description: '',
        category_id: '',
        priority: 'normal',
        type: 'incident'
    });

    const statusOptions = [
        { value: '', label: 'Tất cả trạng thái' },
        { value: 'new', label: 'Mới' },
        { value: 'assigned', label: 'Đã phân công' },
        { value: 'in_progress', label: 'Đang xử lý' },
        { value: 'resolved', label: 'Đã giải quyết' },
        { value: 'closed', label: 'Đã đóng' },
        { value: 'reopened', label: 'Mở lại' }
    ];

    const priorityOptions = [
        { value: '', label: 'Tất cả mức độ' },
        { value: 'low', label: 'Thấp' },
        { value: 'normal', label: 'Bình thường' },
        { value: 'high', label: 'Cao' },
        { value: 'urgent', label: 'Khẩn cấp' }
    ];

    const typeOptions = [
        { value: 'incident', label: 'Sự cố' },
        { value: 'request', label: 'Yêu cầu' },
        { value: 'problem', label: 'Vấn đề' },
        { value: 'change', label: 'Thay đổi' }
    ];

    useEffect(() => {
        fetchTickets();
        fetchCategories();
        fetchUsers();
    }, [filters, pagination.page]);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            const params = {
                ...filters,
                page: pagination.page,
                limit: pagination.limit
            };
            const response = await api.get('/it-support/tickets', { params });
            setTickets(response.data.tickets);
            setPagination(prev => ({
                ...prev,
                total: response.data.total,
                totalPages: response.data.totalPages
            }));
        } catch (error) {
            console.error('Error fetching tickets:', error);
            alert('Không thể tải danh sách tickets');
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await api.get('/it-support/categories');
            setCategories(response.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const handleCreateTicket = async (e) => {
        e.preventDefault();
        try {
            await api.post('/it-support/tickets', newTicket);
            alert('Tạo ticket thành công!');
            setShowCreateModal(false);
            setNewTicket({
                title: '',
                description: '',
                category_id: '',
                priority: 'normal',
                type: 'incident'
            });
            fetchTickets();
        } catch (error) {
            console.error('Error creating ticket:', error);
            alert('Không thể tạo ticket');
        }
    };

    const handleViewDetail = async (ticketId) => {
        try {
            const response = await api.get(`/it-support/tickets/${ticketId}`);
            setSelectedTicket(response.data);
            setShowDetailModal(true);
        } catch (error) {
            console.error('Error fetching ticket detail:', error);
            alert('Không thể tải chi tiết ticket');
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const getStatusBadge = (status) => {
        const statusMap = {
            new: { label: 'Mới', class: 'bg-blue-100 text-blue-700' },
            assigned: { label: 'Đã phân công', class: 'bg-orange-100 text-orange-700' },
            in_progress: { label: 'Đang xử lý', class: 'bg-green-100 text-green-700' },
            resolved: { label: 'Đã giải quyết', class: 'bg-purple-100 text-purple-700' },
            closed: { label: 'Đã đóng', class: 'bg-gray-100 text-gray-700' },
            reopened: { label: 'Mở lại', class: 'bg-red-100 text-red-700' }
        };
        const statusInfo = statusMap[status] || { label: status, class: 'bg-gray-100 text-gray-700' };
        return <span className={`px-2.5 py-1 rounded-full text-xs font-medium inline-block ${statusInfo.class}`}>{statusInfo.label}</span>;
    };

    const getPriorityBadge = (priority) => {
        const priorityMap = {
            low: { label: 'Thấp', class: 'bg-green-100 text-green-800' },
            normal: { label: 'Bình thường', class: 'bg-blue-100 text-blue-800' },
            high: { label: 'Cao', class: 'bg-orange-100 text-orange-800' },
            urgent: { label: 'Khẩn cấp', class: 'bg-red-100 text-red-800' }
        };
        const priorityInfo = priorityMap[priority] || { label: priority, class: 'bg-gray-100 text-gray-700' };
        return <span className={`px-2.5 py-1 rounded-full text-xs font-medium inline-block ${priorityInfo.class}`}>{priorityInfo.label}</span>;
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-semibold text-gray-800">🎫 Quản lý Ticket</h1>
                <button
                    className="px-5 py-2.5 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors"
                    onClick={() => setShowCreateModal(true)}
                >
                    + Tạo Ticket Mới
                </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5 bg-gray-50 p-4 rounded-lg">
                <input
                    type="text"
                    placeholder="🔍 Tìm kiếm ticket..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    className="px-3.5 py-2.5 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <select
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    className="px-3.5 py-2.5 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                    {statusOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <select
                    value={filters.priority}
                    onChange={(e) => handleFilterChange('priority', e.target.value)}
                    className="px-3.5 py-2.5 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                    {priorityOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <select
                    value={filters.category_id}
                    onChange={(e) => handleFilterChange('category_id', e.target.value)}
                    className="px-3.5 py-2.5 border border-gray-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                    <option value="">Tất cả danh mục</option>
                    {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                </select>
            </div>

            {/* Tickets Table */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                {loading ? (
                    <div className="text-center py-16 text-gray-500">Đang tải...</div>
                ) : tickets.length === 0 ? (
                    <div className="text-center py-16 text-gray-500">
                        <p>Không có ticket nào</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b-2 border-gray-200">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Ticket #</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Tiêu đề</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Danh mục</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Mức độ</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Trạng thái</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Người yêu cầu</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Người xử lý</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Ngày tạo</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Hành động</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {tickets.map(ticket => (
                                    <tr key={ticket.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3.5 text-sm font-mono font-semibold text-blue-600">{ticket.ticket_number}</td>
                                        <td className="px-4 py-3.5 text-sm text-gray-900 max-w-xs truncate">{ticket.title}</td>
                                        <td className="px-4 py-3.5 text-sm text-gray-700">{ticket.category?.name}</td>
                                        <td className="px-4 py-3.5 text-sm">{getPriorityBadge(ticket.priority)}</td>
                                        <td className="px-4 py-3.5 text-sm">{getStatusBadge(ticket.status)}</td>
                                        <td className="px-4 py-3.5 text-sm text-gray-700">{ticket.requester?.name}</td>
                                        <td className="px-4 py-3.5 text-sm text-gray-700">{ticket.assignedUser?.name || '-'}</td>
                                        <td className="px-4 py-3.5 text-sm text-gray-700">{new Date(ticket.created_at).toLocaleDateString('vi-VN')}</td>
                                        <td className="px-4 py-3.5 text-sm">
                                            <button
                                                className="px-3 py-1.5 bg-blue-500 text-white rounded text-xs font-medium hover:bg-blue-600 transition-colors"
                                                onClick={() => handleViewDetail(ticket.id)}
                                            >
                                                Xem
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="pagination">
                    <button
                        disabled={pagination.page === 1}
                        onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                    >
                        Trước
                    </button>
                    <span>Trang {pagination.page} / {pagination.totalPages}</span>
                    <button
                        disabled={pagination.page === pagination.totalPages}
                        onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                    >
                        Sau
                    </button>
                </div>
            )}

            {/* Create Ticket Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 rounded-t-xl">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <span className="text-2xl">🎫</span>
                                    Tạo Ticket Mới
                                </h2>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-1 transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <form onSubmit={handleCreateTicket} className="p-6">
                            <div className="space-y-5">
                                {/* Title */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Tiêu đề <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={newTicket.title}
                                        onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })}
                                        placeholder="Nhập tiêu đề ticket (ví dụ: Laptop không khởi động được)"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Mô tả chi tiết <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        required
                                        rows="5"
                                        value={newTicket.description}
                                        onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                                        placeholder="Mô tả chi tiết vấn đề bạn đang gặp phải..."
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                                    />
                                    <p className="mt-1 text-xs text-gray-500">Cung cấp thông tin càng chi tiết càng tốt để được hỗ trợ nhanh hơn</p>
                                </div>

                                {/* Category & Priority Row */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Category */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Danh mục <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            required
                                            value={newTicket.category_id}
                                            onChange={(e) => setNewTicket({ ...newTicket, category_id: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
                                        >
                                            <option value="">Chọn danh mục</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Priority */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Mức độ ưu tiên
                                        </label>
                                        <select
                                            value={newTicket.priority}
                                            onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
                                        >
                                            <option value="low">🟢 Thấp</option>
                                            <option value="normal">🟡 Bình thường</option>
                                            <option value="high">🟠 Cao</option>
                                            <option value="urgent">🔴 Khẩn cấp</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Type */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Loại yêu cầu
                                    </label>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                        {typeOptions.map(opt => (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => setNewTicket({ ...newTicket, type: opt.value })}
                                                className={`px-4 py-3 rounded-lg border-2 font-medium transition-all ${newTicket.type === opt.value
                                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                                                    }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Info Box */}
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <div className="flex gap-3">
                                        <div className="text-blue-600 text-xl">💡</div>
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-blue-900 text-sm mb-1">Lưu ý</h4>
                                            <p className="text-blue-700 text-xs leading-relaxed">
                                                Ticket của bạn sẽ được phân công cho IT Team phù hợp. Bạn sẽ nhận được thông báo khi có cập nhật.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-colors font-medium shadow-lg shadow-blue-500/30"
                                >
                                    ✓ Tạo Ticket
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Ticket Detail Modal */}
            {showDetailModal && selectedTicket && (
                <TicketDetailModal
                    ticket={selectedTicket}
                    onClose={() => {
                        setShowDetailModal(false);
                        setSelectedTicket(null);
                    }}
                    onUpdate={fetchTickets}
                />
            )}
        </div>
    );
};

// Ticket Detail Modal Component
const TicketDetailModal = ({ ticket, onClose, onUpdate }) => {
    const [activeTab, setActiveTab] = useState('details');
    const [newComment, setNewComment] = useState('');
    const [assignedTo, setAssignedTo] = useState(ticket.assigned_to || '');
    const [status, setStatus] = useState(ticket.status || 'new');
    const [resolutionNotes, setResolutionNotes] = useState('');
    const [showCloseModal, setShowCloseModal] = useState(false);
    const [technicians, setTechnicians] = useState([]);

    useEffect(() => {
        fetchTechnicians();
    }, []);

    const fetchTechnicians = async () => {
        try {
            // Try HRMS employees endpoint
            const response = await api.get('/hrms/employees');
            console.log('Employees response:', response.data);

            // Handle both array and object responses
            let users = [];
            if (Array.isArray(response.data)) {
                users = response.data;
            } else if (response.data.employees) {
                users = response.data.employees;
            } else if (response.data.data) {
                users = response.data.data;
            }

            console.log('Parsed users:', users);

            // Show all employees for now (can filter by role later)
            setTechnicians(users);
            console.log('Set technicians:', users);
        } catch (error) {
            console.error('Error fetching technicians:', error);
            // Fallback: use empty array
            setTechnicians([]);
        }
    };

    const handleAssign = async () => {
        if (!assignedTo) {
            alert('Vui lòng chọn người xử lý');
            return;
        }
        try {
            await api.post(`/it-support/tickets/${ticket.id}/assign`, {
                assigned_to: assignedTo
            });
            alert('Đã phân công ticket thành công!');
            onUpdate();
            onClose();
        } catch (error) {
            console.error('Error assigning ticket:', error);
            alert('Không thể phân công ticket');
        }
    };

    const handleStatusUpdate = async () => {
        try {
            await api.post(`/it-support/tickets/${ticket.id}/status`, {
                status: status
            });
            alert('Đã cập nhật trạng thái!');
            onUpdate();
            onClose();
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Không thể cập nhật trạng thái');
        }
    };

    const handleClose = async () => {
        if (!resolutionNotes.trim()) {
            alert('Vui lòng nhập ghi chú xử lý');
            return;
        }
        try {
            await api.post(`/it-support/tickets/${ticket.id}/close`, {
                resolution_notes: resolutionNotes
            });
            alert('Đã đóng ticket thành công!');
            setShowCloseModal(false);
            onUpdate();
            onClose();
        } catch (error) {
            console.error('Error closing ticket:', error);
            alert('Không thể đóng ticket');
        }
    };

    const handleReopen = async () => {
        if (!confirm('Bạn có chắc muốn mở lại ticket này?')) return;
        try {
            await api.post(`/it-support/tickets/${ticket.id}/reopen`);
            alert('Đã mở lại ticket thành công!');
            onUpdate();
            onClose();
        } catch (error) {
            console.error('Error reopening ticket:', error);
            alert('Không thể mở lại ticket');
        }
    };

    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        try {
            await api.post(`/it-support/tickets/${ticket.id}/activities`, {
                notes: newComment
            });
            alert('Đã thêm comment');
            setNewComment('');
            onUpdate();
            // Refresh ticket detail
            const response = await api.get(`/it-support/tickets/${ticket.id}`);
            ticket.activities = response.data.activities;
        } catch (error) {
            console.error('Error adding comment:', error);
            alert('Không thể thêm comment');
        }
    };

    const getStatusBadge = (status) => {
        const statusMap = {
            new: { label: 'Mới', class: 'bg-blue-100 text-blue-700 border-blue-300' },
            assigned: { label: 'Đã phân công', class: 'bg-orange-100 text-orange-700 border-orange-300' },
            in_progress: { label: 'Đang xử lý', class: 'bg-green-100 text-green-700 border-green-300' },
            resolved: { label: 'Đã giải quyết', class: 'bg-purple-100 text-purple-700 border-purple-300' },
            closed: { label: 'Đã đóng', class: 'bg-gray-100 text-gray-700 border-gray-300' },
            reopened: { label: 'Mở lại', class: 'bg-red-100 text-red-700 border-red-300' }
        };
        const statusInfo = statusMap[status] || { label: status, class: 'bg-gray-100 text-gray-700 border-gray-300' };
        return <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusInfo.class}`}>{statusInfo.label}</span>;
    };

    const getPriorityBadge = (priority) => {
        const priorityMap = {
            low: { label: 'Thấp', icon: '🟢', class: 'bg-green-50 text-green-700' },
            normal: { label: 'Bình thường', icon: '🟡', class: 'bg-yellow-50 text-yellow-700' },
            high: { label: 'Cao', icon: '🟠', class: 'bg-orange-50 text-orange-700' },
            urgent: { label: 'Khẩn cấp', icon: '🔴', class: 'bg-red-50 text-red-700' }
        };
        const priorityInfo = priorityMap[priority] || { label: priority, icon: '⚪', class: 'bg-gray-50 text-gray-700' };
        return <span className={`px-3 py-1 rounded-lg text-sm font-medium ${priorityInfo.class}`}>{priorityInfo.icon} {priorityInfo.label}</span>;
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                                <h2 className="text-xl font-bold text-white">{ticket.ticket_number}</h2>
                                {getStatusBadge(ticket.status)}
                            </div>
                            <p className="text-white text-opacity-90">{ticket.title}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-1 transition-colors ml-4"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 bg-gray-50">
                    <nav className="flex -mb-px px-6">
                        <button
                            onClick={() => setActiveTab('details')}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'details'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            📋 Chi tiết
                        </button>
                        <button
                            onClick={() => setActiveTab('activities')}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'activities'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            💬 Lịch sử ({ticket.activities?.length || 0})
                        </button>
                        <button
                            onClick={() => setActiveTab('attachments')}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'attachments'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            📎 File đính kèm ({ticket.attachments?.length || 0})
                        </button>
                    </nav>
                </div>

                {/* Action Controls */}
                <div className="bg-white border-b border-gray-200 px-6 py-4">
                    <div className="space-y-4">
                        {/* Assign Ticket */}
                        <div className="flex items-end gap-4">
                            <div className="flex-1">
                                <label className="block text-xs font-semibold text-gray-700 mb-2">
                                    👤 Phân công cho
                                </label>
                                <select
                                    value={assignedTo}
                                    onChange={(e) => setAssignedTo(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white"
                                >
                                    <option value="">Chọn người xử lý</option>
                                    {technicians.map(tech => {
                                        const displayName = tech.full_name || tech.name || 'Unknown';
                                        const shortName = displayName.length > 30 ? displayName.substring(0, 27) + '...' : displayName;
                                        return (
                                            <option key={tech.id} value={tech.id}>
                                                {shortName}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>
                            <button
                                onClick={handleAssign}
                                disabled={!assignedTo || assignedTo === ticket.assigned_to}
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                            >
                                Assign
                            </button>
                        </div>

                        {/* Update Status */}
                        <div className="flex items-end gap-4">
                            <div className="flex-1">
                                <label className="block text-xs font-semibold text-gray-700 mb-2">
                                    🔄 Cập nhật trạng thái
                                </label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white"
                                >
                                    <option value="new">Mới</option>
                                    <option value="assigned">Đã phân công</option>
                                    <option value="in_progress">Đang xử lý</option>
                                    <option value="resolved">Đã giải quyết</option>
                                    <option value="closed">Đã đóng</option>
                                    <option value="reopened">Mở lại</option>
                                </select>
                            </div>
                            <button
                                onClick={handleStatusUpdate}
                                disabled={status === ticket.status}
                                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                            >
                                Update
                            </button>
                        </div>

                        {/* Quick Actions */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-2">
                                ⚡ Hành động nhanh
                            </label>
                            <div className="flex gap-2">
                                {(ticket.status === 'resolved' || ticket.status === 'in_progress') && (
                                    <button
                                        onClick={() => setShowCloseModal(true)}
                                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
                                    >
                                        ✓ Đóng Ticket
                                    </button>
                                )}
                                {ticket.status === 'closed' && (
                                    <button
                                        onClick={handleReopen}
                                        className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium"
                                    >
                                        🔓 Mở lại
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === 'details' && (
                        <div className="space-y-6">
                            {/* Info Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Mức độ ưu tiên</label>
                                    <div className="mt-2">{getPriorityBadge(ticket.priority)}</div>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Danh mục</label>
                                    <p className="mt-2 text-gray-900 font-medium">{ticket.category?.name || 'N/A'}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Người yêu cầu</label>
                                    <p className="mt-2 text-gray-900 font-medium">{ticket.requester?.name}</p>
                                    <p className="text-sm text-gray-500">{ticket.requester?.email}</p>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Người xử lý</label>
                                    <p className="mt-2 text-gray-900 font-medium">{ticket.assignedUser?.name || 'Chưa phân công'}</p>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-sm font-semibold text-gray-700 mb-2 block">Mô tả chi tiết</label>
                                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                    <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
                                </div>
                            </div>

                            {/* Resolution Notes */}
                            {ticket.resolution_notes && (
                                <div>
                                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Ghi chú xử lý</label>
                                    <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                                        <p className="text-gray-700 whitespace-pre-wrap">{ticket.resolution_notes}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'activities' && (
                        <div className="space-y-6">
                            {/* Add Comment */}
                            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <label className="text-sm font-semibold text-gray-700 mb-2 block">Thêm comment</label>
                                <textarea
                                    placeholder="Nhập comment của bạn..."
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    rows="3"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                                />
                                <button
                                    onClick={handleAddComment}
                                    className="mt-3 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                >
                                    💬 Gửi comment
                                </button>
                            </div>

                            {/* Activity Timeline */}
                            <div className="space-y-4">
                                {ticket.activities?.map((activity, index) => (
                                    <div key={activity.id} className="flex gap-4">
                                        <div className="flex flex-col items-center">
                                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl">
                                                {activity.action_type === 'created' ? '🆕' : '💬'}
                                            </div>
                                            {index < ticket.activities.length - 1 && (
                                                <div className="w-0.5 flex-1 bg-gray-200 my-1"></div>
                                            )}
                                        </div>
                                        <div className="flex-1 bg-white rounded-lg border border-gray-200 p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="font-semibold text-gray-900">{activity.user?.name || 'System'}</span>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(activity.created_at).toLocaleString('vi-VN')}
                                                </span>
                                            </div>
                                            <p className="text-gray-700">{activity.notes}</p>
                                        </div>
                                    </div>
                                ))}
                                {(!ticket.activities || ticket.activities.length === 0) && (
                                    <div className="text-center py-8 text-gray-500">
                                        <div className="text-4xl mb-2">📭</div>
                                        <p>Chưa có hoạt động nào</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'attachments' && (
                        <div>
                            {ticket.attachments?.length === 0 || !ticket.attachments ? (
                                <div className="text-center py-12 text-gray-500">
                                    <div className="text-6xl mb-4">📎</div>
                                    <p className="text-lg">Chưa có file đính kèm</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {ticket.attachments?.map(file => (
                                        <div key={file.id} className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="text-3xl">📄</div>
                                                    <div>
                                                        <p className="font-medium text-gray-900">{file.file_name}</p>
                                                        <p className="text-xs text-gray-500">{file.file_size || 'N/A'}</p>
                                                    </div>
                                                </div>
                                                <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors text-sm font-medium">
                                                    Tải xuống
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Close Ticket Modal */}
            {showCloseModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4 rounded-t-xl">
                            <h3 className="text-xl font-bold text-white">✓ Đóng Ticket</h3>
                        </div>
                        <div className="p-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Ghi chú xử lý <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                value={resolutionNotes}
                                onChange={(e) => setResolutionNotes(e.target.value)}
                                placeholder="Nhập ghi chú về cách xử lý vấn đề..."
                                rows="5"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
                            />
                            <p className="mt-2 text-xs text-gray-500">
                                Ghi chú này sẽ được lưu lại để tham khảo sau này
                            </p>
                        </div>
                        <div className="flex gap-3 px-6 pb-6">
                            <button
                                onClick={() => setShowCloseModal(false)}
                                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleClose}
                                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                            >
                                ✓ Đóng Ticket
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Tickets;
