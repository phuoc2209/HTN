import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import EditModal from '../../components/shared/EditModal';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import ActionButtons from '../../components/shared/ActionButtons';

const ShiftManagement = () => {
    const [shifts, setShifts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingShift, setEditingShift] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchShifts();
    }, []);

    const fetchShifts = async () => {
        try {
            setLoading(true);
            const response = await api.get('/hrms/shifts');
            setShifts(response.data?.data || response.data || []);
        } catch (error) {
            console.error('Error fetching shifts:', error);
            setShifts([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (data) => {
        try {
            await api.post('/hrms/shifts', data);
            setShowCreateModal(false);
            fetchShifts();
            alert('Tạo ca làm việc thành công!');
        } catch (error) {
            console.error('Error creating shift:', error);
            alert(error.response?.data?.message || 'Lỗi tạo ca làm việc!');
        }
    };

    const handleEdit = (shift) => {
        setEditingShift(shift);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/shifts/${editingShift.id}`, data);
            setShowEditModal(false);
            fetchShifts();
            alert('Cập nhật ca làm việc thành công!');
        } catch (error) {
            console.error('Error updating shift:', error);
            alert('Lỗi cập nhật ca làm việc!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/shifts/${deletingId}`);
            setShowDeleteModal(false);
            fetchShifts();
            alert('Xóa ca làm việc thành công!');
        } catch (error) {
            console.error('Error deleting shift:', error);
            alert('Lỗi xóa ca làm việc!');
        }
    };

    const shiftFields = [
        { name: 'name', label: 'Tên ca', type: 'text', required: true },
        { name: 'start_time', label: 'Giờ bắt đầu', type: 'time', required: true },
        { name: 'end_time', label: 'Giờ kết thúc', type: 'time', required: true },
        { name: 'break_duration', label: 'Thời gian nghỉ (phút)', type: 'number' },
        { name: 'description', label: 'Mô tả', type: 'textarea', fullWidth: true }
    ];

    const formatTime = (time) => {
        if (!time) return 'N/A';
        return time.substring(0, 5); // HH:MM
    };

    const calculateDuration = (start, end) => {
        if (!start || !end) return 'N/A';
        const [startH, startM] = start.split(':').map(Number);
        const [endH, endM] = end.split(':').map(Number);
        let hours = endH - startH;
        let minutes = endM - startM;
        if (minutes < 0) {
            hours--;
            minutes += 60;
        }
        return `${hours}h ${minutes}m`;
    };

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        ⏰ Quản lý ca làm việc
                    </h1>
                    <p className="text-gray-500 mt-1">Tạo và quản lý các ca làm việc cho nhân viên</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition font-medium"
                >
                    ➕ Tạo ca mới
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card p-6 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Tổng số ca</p>
                            <h3 className="text-3xl font-bold text-gray-900">{shifts.length}</h3>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl">
                            📋
                        </div>
                    </div>
                </div>
                <div className="card p-6 bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Ca đang hoạt động</p>
                            <h3 className="text-3xl font-bold text-gray-900">{shifts.filter(s => s.is_active !== false).length}</h3>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl">
                            ✅
                        </div>
                    </div>
                </div>
                <div className="card p-6 bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Ca tùy chỉnh</p>
                            <h3 className="text-3xl font-bold text-gray-900">{shifts.filter(s => s.is_default === false).length}</h3>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl">
                            ⚙️
                        </div>
                    </div>
                </div>
            </div>

            {/* Shifts Table */}
            <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Danh sách ca làm việc</h3>
                {loading ? (
                    <div className="text-center py-12 text-gray-500">Đang tải...</div>
                ) : shifts.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        <p className="text-xl mb-2">📋</p>
                        <p>Chưa có ca làm việc nào</p>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                        >
                            Tạo ca đầu tiên
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Tên ca</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Giờ bắt đầu</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Giờ kết thúc</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Thời lượng</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Nghỉ giữa ca</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Trạng thái</th>
                                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {shifts.map(shift => (
                                    <tr key={shift.id} className="hover:bg-gray-50 transition">
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-gray-900">{shift.name}</span>
                                                {shift.is_default && (
                                                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                                                        Mặc định
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                            {formatTime(shift.start_time)}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                            {formatTime(shift.end_time)}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                            {calculateDuration(shift.start_time, shift.end_time)}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                            {shift.break_duration || 0} phút
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs rounded-full ${shift.is_active !== false
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-gray-100 text-gray-700'
                                                }`}>
                                                {shift.is_active !== false ? 'Hoạt động' : 'Tạm dừng'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <ActionButtons
                                                onEdit={() => handleEdit(shift)}
                                                onDelete={() => handleDeleteClick(shift.id)}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            <EditModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSave={handleCreate}
                title="Tạo ca làm việc mới"
                data={{}}
                fields={shiftFields}
            />

            {/* Edit Modal */}
            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdate}
                title="Chỉnh sửa ca làm việc"
                data={editingShift}
                fields={shiftFields}
            />

            {/* Delete Modal */}
            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa ca làm việc"
                message="Bạn có chắc chắn muốn xóa ca làm việc này?"
            />
        </div>
    );
};

export default ShiftManagement;
