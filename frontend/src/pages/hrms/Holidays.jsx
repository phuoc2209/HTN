import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';
import ActionButtons from '../../components/shared/ActionButtons';

const holidayTypeMap = {
    public: 'Lễ quốc gia',
    company: 'Nội bộ công ty',
    regional: 'Khu vực'
};

const Holidays = () => {
    const [holidays, setHolidays] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({ year: new Date().getFullYear(), type: '' });
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingHoliday, setEditingHoliday] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchHolidays = async () => {
        try {
            setLoading(true);
            setError(null);
            const params = {};
            if (filters.year) params.year = filters.year;
            if (filters.type) params.holidayType = filters.type;
            const response = await api.get('/hrms/holidays', { params });
            setHolidays(response.data || response);
        } catch (err) {
            console.error('Failed to fetch holidays:', err);
            setError(err.response?.data?.message || 'Không thể tải dữ liệu ngày nghỉ');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHolidays();
    }, [filters.year, filters.type]);

    const handleEdit = (holiday) => {
        setEditingHoliday(holiday);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/holidays/${editingHoliday.id}`, data);
            setShowEditModal(false);
            fetchHolidays();
            alert('Cập nhật thành công!');
        } catch (error) {
            console.error('Error updating holiday:', error);
            alert('Lỗi cập nhật!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/holidays/${deletingId}`);
            setShowDeleteModal(false);
            fetchHolidays();
            alert('Xóa thành công!');
        } catch (error) {
            console.error('Error deleting holiday:', error);
            alert('Lỗi xóa!');
        }
    };

    const holidayFields = [
        { name: 'holidayName', label: 'Tên ngày nghỉ', type: 'text', required: true },
        { name: 'holidayDate', label: 'Ngày', type: 'date', required: true },
        {
            name: 'holidayType', label: 'Loại', type: 'select', required: true, options: [
                { value: 'public', label: 'Lễ quốc gia' },
                { value: 'company', label: 'Nội bộ công ty' },
                { value: 'regional', label: 'Khu vực' }
            ]
        },
        { name: 'isRecurring', label: 'Lặp lại hàng năm', type: 'checkbox' },
        { name: 'description', label: 'Mô tả', type: 'textarea', fullWidth: true }
    ];

    const filteredHolidays = useMemo(() => holidays, [holidays]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Lịch nghỉ lễ</h1>
                    <p className="text-gray-500">Danh sách ngày nghỉ lễ chính thức và nội bộ của công ty.</p>
                </div>
                <div className="flex flex-col md:flex-row md:items-center gap-3 w-full md:w-auto">
                    <input
                        type="number"
                        min="2000"
                        max="2100"
                        value={filters.year}
                        onChange={(e) => setFilters(prev => ({ ...prev, year: e.target.value }))}
                        className="px-4 py-2 border border-gray-300 rounded-md w-full md:w-24"
                    />
                    <select
                        value={filters.type}
                        onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
                        className="px-4 py-2 border border-gray-300 rounded-md"
                    >
                        <option value="">Tất cả loại</option>
                        <option value="public">Lễ quốc gia</option>
                        <option value="company">Nội bộ công ty</option>
                        <option value="regional">Khu vực</option>
                    </select>
                    <button
                        onClick={fetchHolidays}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                    >
                        Tải lại
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow">
                {loading && (
                    <div className="py-10 text-center text-gray-500">Đang tải dữ liệu...</div>
                )}

                {error && !loading && (
                    <div className="py-4 px-4 text-red-600 text-sm">{error}</div>
                )}

                {!loading && !error && (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Tên ngày nghỉ</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Ngày</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Loại</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Lặp lại hàng năm</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Mô tả</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredHolidays.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                                            Không có ngày nghỉ nào cho bộ lọc hiện tại.
                                        </td>
                                    </tr>
                                )}
                                {filteredHolidays.map(holiday => (
                                    <tr key={holiday.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 font-medium text-gray-900">{holiday.holidayName}</td>
                                        <td className="px-4 py-3">{holiday.holidayDate ? new Date(holiday.holidayDate).toLocaleDateString('vi-VN') : '-'}</td>
                                        <td className="px-4 py-3">{holidayTypeMap[holiday.holidayType] || holiday.holidayType}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 inline-flex text-xs font-semibold rounded-full ${holiday.isRecurring ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                                {holiday.isRecurring ? 'Có' : 'Không'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600 max-w-lg">{holiday.description || '-'}</td>
                                        <td className="px-4 py-3">
                                            <ActionButtons
                                                onEdit={() => handleEdit(holiday)}
                                                onDelete={() => handleDeleteClick(holiday.id)}
                                            />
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
                title="Sửa ngày nghỉ"
                data={editingHoliday}
                fields={holidayFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa ngày nghỉ"
                message="Bạn có chắc chắn muốn xóa ngày nghỉ này?"
            />
        </div>
    );
};

export default Holidays;




