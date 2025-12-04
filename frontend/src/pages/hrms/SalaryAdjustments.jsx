import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';
import ActionButtons from '../../components/shared/ActionButtons';

const formatCurrency = (value) => {
    if (value === null || value === undefined) return '-';
    return Number(value).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
};

const formatDate = (value) => {
    if (!value) return '-';
    return new Date(value).toLocaleDateString('vi-VN');
};

const SalaryAdjustments = () => {
    const [adjustments, setAdjustments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingAdjustment, setEditingAdjustment] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchAdjustments = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/hrms/salary-adjustments');
            const data = response.data || response;
            setAdjustments(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to fetch salary adjustments:', err);
            setError(err.response?.data?.message || 'Không thể tải dữ liệu điều chỉnh lương');
            setAdjustments([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdjustments();
    }, []);

    const handleEdit = (adjustment) => {
        setEditingAdjustment(adjustment);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/salary-adjustments/${editingAdjustment.id}`, data);
            setShowEditModal(false);
            fetchAdjustments();
            alert('Cập nhật thành công!');
        } catch (error) {
            console.error('Error updating adjustment:', error);
            alert('Lỗi cập nhật!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/salary-adjustments/${deletingId}`);
            setShowDeleteModal(false);
            fetchAdjustments();
            alert('Xóa thành công!');
        } catch (error) {
            console.error('Error deleting adjustment:', error);
            alert('Lỗi xóa!');
        }
    };

    const handleApprove = async (id) => {
        try {
            await api.post(`/hrms/salary-adjustments/${id}/approve`);
            fetchAdjustments();
            alert('Đã phê duyệt!');
        } catch (error) {
            console.error('Error approving adjustment:', error);
            alert('Lỗi phê duyệt!');
        }
    };

    const adjustmentFields = [
        {
            name: 'adjustmentType', label: 'Loại', type: 'select', required: true, options: [
                { value: 'promotion', label: 'Thăng chức' },
                { value: 'annual_increase', label: 'Tăng lương hàng năm' },
                { value: 'performance', label: 'Hiệu suất' },
                { value: 'cost_of_living', label: 'Chi phí sinh hoạt' },
                { value: 'other', label: 'Khác' }
            ]
        },
        { name: 'oldSalary', label: 'Lương cũ', type: 'number', required: true },
        { name: 'newSalary', label: 'Lương mới', type: 'number', required: true },
        { name: 'effectiveDate', label: 'Ngày hiệu lực', type: 'date', required: true },
        { name: 'reason', label: 'Lý do', type: 'textarea', fullWidth: true }
    ];

    const filteredAdjustments = useMemo(() => {
        if (!search.trim()) return adjustments;
        const keyword = search.trim().toLowerCase();
        return adjustments.filter(item => {
            const employeeName = (item?.employee?.name || item?.user?.name || '').toLowerCase();
            const approverName = item?.approver?.name?.toLowerCase() || '';
            const adjustmentType = item?.adjustmentType?.toLowerCase() || '';
            return (
                employeeName.includes(keyword) ||
                approverName.includes(keyword) ||
                adjustmentType.includes(keyword)
            );
        });
    }, [adjustments, search]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Điều chỉnh lương</h1>
                    <p className="text-gray-500">Theo dõi các điều chỉnh lương đã được phê duyệt trong hệ thống.</p>
                </div>
                <button
                    onClick={fetchAdjustments}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md shadow"
                >
                    Tải lại dữ liệu
                </button>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
                <div className="mb-4 flex items-center justify-between">
                    <input
                        type="text"
                        placeholder="Tìm kiếm theo nhân viên, người duyệt, loại điều chỉnh..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {loading && (
                    <div className="py-10 text-center text-gray-500">Đang tải dữ liệu...</div>
                )}

                {error && !loading && (
                    <div className="py-4 text-red-600 text-sm">{error}</div>
                )}

                {!loading && !error && (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Nhân viên</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Loại</th>
                                    <th className="px-4 py-3 text-right font-semibold text-gray-600">Lương cũ</th>
                                    <th className="px-4 py-3 text-right font-semibold text-gray-600">Lương mới</th>
                                    <th className="px-4 py-3 text-right font-semibold text-gray-600">Chênh lệch</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Ngày hiệu lực</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Người duyệt</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Ghi chú</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredAdjustments.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                                            Không có dữ liệu phù hợp.
                                        </td>
                                    </tr>
                                )}
                                {filteredAdjustments.map(item => (
                                    <tr key={item.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-900">{item.employee?.name || item.user?.name || 'N/A'}</div>
                                            <div className="text-xs text-gray-500">{item.employee?.email || item.user?.email}</div>
                                        </td>
                                        <td className="px-4 py-3 capitalize">{item.adjustmentType}</td>
                                        <td className="px-4 py-3 text-right">{formatCurrency(item.oldSalary)}</td>
                                        <td className="px-4 py-3 text-right">{formatCurrency(item.newSalary)}</td>
                                        <td className="px-4 py-3 text-right text-blue-600 font-semibold">
                                            {formatCurrency(item.adjustmentAmount)}
                                        </td>
                                        <td className="px-4 py-3">{formatDate(item.effectiveDate)}</td>
                                        <td className="px-4 py-3">{item.approver?.name || '-'}</td>
                                        <td className="px-4 py-3 text-gray-600 max-w-xs">
                                            {item.reason || item.notes || '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <ActionButtons
                                                    onEdit={() => handleEdit(item)}
                                                    onDelete={() => handleDeleteClick(item.id)}
                                                />
                                                {item.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleApprove(item.id)}
                                                        className="px-2 py-1 text-xs text-green-600 hover:bg-green-50 rounded"
                                                    >
                                                        Phê duyệt
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdate}
                title="Sửa điều chỉnh lương"
                data={editingAdjustment}
                fields={adjustmentFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa điều chỉnh lương"
                message="Bạn có chắc chắn muốn xóa?"
            />
        </div>
    );
};

export default SalaryAdjustments;

