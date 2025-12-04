import React, { useState, useEffect } from 'react';
import { useAttendance } from '../../hooks/useAttendance';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import ActionButtons from '../../components/shared/ActionButtons';

const Shifts = () => {
    const { shifts, departments, createShift, updateShift, deleteShift, loading } = useAttendance();
    const [showForm, setShowForm] = useState(false);
    const [editingShift, setEditingShift] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const handleCreateShift = async (formData) => {
        try {
            await createShift(formData);
            setShowForm(false);
        } catch (error) {
            console.error('Lỗi tạo ca:', error);
        }
    };

    const handleUpdateShift = async (formData) => {
        try {
            await updateShift(editingShift.id, formData);
            setEditingShift(null);
            setShowForm(false);
        } catch (error) {
            console.error('Lỗi cập nhật ca:', error);
        }
    };

    const handleEditShift = (shift) => {
        setEditingShift(shift);
        setShowForm(true);
    };

    const handleDeleteShift = async (shiftId) => {
        setDeletingId(shiftId);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        try {
            await deleteShift(deletingId);
            setShowDeleteModal(false);
            alert('Xóa ca làm việc thành công!');
        } catch (error) {
            console.error('Lỗi xóa ca:', error);
            alert('Lỗi xóa ca!');
        }
    };

    const handleCancelForm = () => {
        setShowForm(false);
        setEditingShift(null);
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">Quản lý ca làm việc</h1>
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
                    >
                        Tạo ca mới
                    </button>
                </div>

                {showForm && (
                    <div className="mb-6">
                        <ShiftForm
                            shift={editingShift}
                            onSubmit={editingShift ? handleUpdateShift : handleCreateShift}
                            onCancel={handleCancelForm}
                            departments={departments}
                        />
                    </div>
                )}

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Tên ca
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Giờ làm việc
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Thời gian gia hạn
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Phòng ban
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Trạng thái
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Thao tác
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {shifts.map((shift) => (
                                <tr key={shift.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">
                                                {shift.name}
                                            </div>
                                            {shift.description && (
                                                <div className="text-sm text-gray-500">
                                                    {shift.description}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {shift.startTime} - {shift.endTime}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {shift.gracePeriod} phút
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {shift.department?.name || 'Tất cả'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${shift.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {shift.isActive ? 'Hoạt động' : 'Tạm dừng'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <ActionButtons
                                            onEdit={() => handleEditShift(shift)}
                                            onDelete={() => handleDeleteShift(shift.id)}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {shifts.length === 0 && (
                    <div className="text-center py-8">
                        <p className="text-gray-500">Chưa có ca làm việc nào</p>
                    </div>
                )}
            </div>

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={confirmDelete}
                title="Xóa ca làm việc"
                message="Bạn có chắc chắn muốn xóa ca làm việc này?"
            />
        </div>
    );
};

export default Shifts;