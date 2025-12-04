import React, { useEffect, useState, useMemo } from 'react';
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip
} from 'recharts';
import { api } from '../../lib/api';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';
import ActionButtons from '../../components/shared/ActionButtons';

const defaultForm = {
    user_id: '',
    insurance_number: '',
    contribution_rate: 32.5,
    salary_base: '',
    effective_date: '',
    expiry_date: '',
    notes: ''
};

const Insurance = () => {
    const [records, setRecords] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [form, setForm] = useState(defaultForm);
    const [loading, setLoading] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchRecords = async () => {
        try {
            setLoading(true);
            const response = await api.get('/hrms/insurance');
            setRecords(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Failed to load insurance data:', error);
            setRecords([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchEmployees = async () => {
        try {
            const response = await api.get('/hrms/employees');
            setEmployees(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Failed to load employees list:', error);
        }
    };

    useEffect(() => {
        fetchRecords();
        fetchEmployees();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!form.user_id || !form.insurance_number || !form.effective_date) return;
        try {
            await api.post('/hrms/insurance', {
                ...form,
                salary_base: form.salary_base ? Number(form.salary_base) : 0
            });
            setForm(defaultForm);
            fetchRecords();
        } catch (error) {
            console.error('Failed to enroll insurance:', error);
        }
    };

    const updateStatus = async (id, action) => {
        try {
            if (action === 'submit') {
                await api.post(`/hrms/insurance/${id}/submit`);
            } else if (action === 'close') {
                await api.post(`/hrms/insurance/${id}/close`);
            }
            fetchRecords();
        } catch (error) {
            console.error('Failed to update insurance status:', error);
        }
    };

    const handleEdit = (record) => {
        setEditingRecord(record);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/insurance/${editingRecord.id}`, data);
            setShowEditModal(false);
            fetchRecords();
            alert('Cập nhật thành công!');
        } catch (error) {
            console.error('Error updating insurance:', error);
            alert('Lỗi cập nhật!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/insurance/${deletingId}`);
            setShowDeleteModal(false);
            fetchRecords();
            alert('Xóa thành công!');
        } catch (error) {
            console.error('Error deleting insurance:', error);
            alert('Lỗi xóa!');
        }
    };

    const handleExportReport = async () => {
        try {
            const response = await api.get('/hrms/insurance/export', {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `insurance_report_${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Error exporting report:', error);
            alert('Lỗi xuất báo cáo!');
        }
    };

    const insuranceFields = [
        { name: 'insurance_number', label: 'Số sổ BHXH', type: 'text', required: true },
        { name: 'salary_base', label: 'Mức lương đóng BH', type: 'number', required: true },
        { name: 'contribution_rate', label: '% đóng', type: 'number', required: true },
        { name: 'effective_date', label: 'Ngày hiệu lực', type: 'date', required: true },
        { name: 'expiry_date', label: 'Ngày hết hạn', type: 'date' },
        { name: 'notes', label: 'Ghi chú', type: 'textarea', fullWidth: true }
    ];

    const summaryCards = useMemo(() => {
        const counts = records.reduce((acc, record) => {
            acc[record.status] = (acc[record.status] || 0) + 1;
            return acc;
        }, {});
        return [
            { label: 'Đang đóng', value: counts.active || 0, icon: '🩺', gradient: 'from-emerald-50 to-emerald-100' },
            { label: 'Đang điều chỉnh', value: counts.adjusting || 0, icon: '♻️', gradient: 'from-blue-50 to-blue-100' },
            { label: 'Bản nháp', value: counts.draft || 0, icon: '📝', gradient: 'from-yellow-50 to-yellow-100' },
            { label: 'Đã chốt', value: counts.closed || 0, icon: '✅', gradient: 'from-purple-50 to-purple-100' }
        ];
    }, [records]);

    const statusDistribution = useMemo(() => summaryCards.map(card => ({
        name: card.label,
        value: card.value,
        color:
            card.label === 'Đang đóng' ? '#10b981' :
                card.label === 'Đang điều chỉnh' ? '#3b82f6' :
                    card.label === 'Bản nháp' ? '#f97316' :
                        '#8b5cf6'
    })), [summaryCards]);

    return (
        <div className="p-6 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-500 to-blue-500 bg-clip-text text-transparent">
                    🛡️ Trung tâm bảo hiểm xã hội
                </h1>
                <p className="text-lg text-gray-500">
                    Quản lý nộp BHXH - Theo dõi mức đóng - Xuất báo cáo
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {summaryCards.map((card) => (
                    <div key={card.label} className={`card p-5 bg-gradient-to-br ${card.gradient} border border-white shadow-lg`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">{card.label}</p>
                                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                            </div>
                            <span className="text-2xl">{card.icon}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="card p-6 xl:col-span-2">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Tạo hồ sơ BHXH</h3>
                            <p className="text-sm text-gray-500">Nhập thông tin đóng góp và hiệu lực</p>
                        </div>
                        <button
                            onClick={fetchRecords}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                        >
                            Làm mới
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <select
                            name="user_id"
                            value={form.user_id}
                            onChange={handleChange}
                            required
                            className="px-3 py-2 border border-gray-300 rounded-md"
                        >
                            <option value="">-- Chọn nhân viên --</option>
                            {employees.map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                    {emp.name}
                                </option>
                            ))}
                        </select>
                        <input
                            type="text"
                            name="insurance_number"
                            placeholder="Số sổ BHXH"
                            value={form.insurance_number}
                            onChange={handleChange}
                            required
                            className="px-3 py-2 border border-gray-300 rounded-md"
                        />
                        <input
                            type="number"
                            name="salary_base"
                            placeholder="Mức lương đóng BH"
                            value={form.salary_base}
                            onChange={handleChange}
                            required
                            className="px-3 py-2 border border-gray-300 rounded-md"
                        />
                        <input
                            type="number"
                            name="contribution_rate"
                            placeholder="% đóng (mặc định 32.5%)"
                            value={form.contribution_rate}
                            onChange={handleChange}
                            className="px-3 py-2 border border-gray-300 rounded-md"
                        />
                        <input
                            type="date"
                            name="effective_date"
                            value={form.effective_date}
                            onChange={handleChange}
                            required
                            className="px-3 py-2 border border-gray-300 rounded-md"
                        />
                        <input
                            type="date"
                            name="expiry_date"
                            value={form.expiry_date}
                            onChange={handleChange}
                            className="px-3 py-2 border border-gray-300 rounded-md"
                        />
                        <button
                            type="submit"
                            className="md:col-span-3 px-4 py-2 bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700 text-white rounded-md font-medium"
                        >
                            ➕ Tạo hồ sơ BHXH
                        </button>
                    </form>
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
                                outerRadius={80}
                                label={({ name, value }) => `${name}: ${value}`}
                            >
                                {statusDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>

                    <div className="mt-4 pt-4 border-t">
                        <button
                            onClick={handleExportReport}
                            className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-medium flex items-center justify-center gap-2"
                        >
                            📥 Xuất báo cáo BHXH
                        </button>
                    </div>
                </div>
            </div>

            <div className="card p-6">
                {loading ? (
                    <div className="text-gray-500 py-8 text-center">Đang tải dữ liệu...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Nhân viên</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Số BHXH</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Mức đóng</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Tỷ lệ</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Hiệu lực</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Trạng thái</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {records.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-6 text-center text-gray-500">
                                            Chưa có dữ liệu bảo hiểm.
                                        </td>
                                    </tr>
                                )}
                                {records.map((record) => (
                                    <tr key={record.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-900">{record.employee?.name}</div>
                                            <div className="text-xs text-gray-500">{record.employee?.email}</div>
                                        </td>
                                        <td className="px-4 py-3">{record.insurance_number}</td>
                                        <td className="px-4 py-3 text-blue-600 font-semibold">
                                            {record.salary_base ? `${Number(record.salary_base).toLocaleString('vi-VN')} đ` : '-'}
                                        </td>
                                        <td className="px-4 py-3">{record.contribution_rate}%</td>
                                        <td className="px-4 py-3">
                                            {record.effective_date} - {record.expiry_date || 'N/A'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs ${record.status === 'active' ? 'bg-green-100 text-green-800' :
                                                record.status === 'draft' ? 'bg-yellow-100 text-yellow-700' :
                                                    record.status === 'adjusting' ? 'bg-indigo-100 text-indigo-700' :
                                                        'bg-gray-100 text-gray-600'
                                                }`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 space-x-2">
                                            <div className="flex gap-2">
                                                <ActionButtons
                                                    onEdit={() => handleEdit(record)}
                                                    onDelete={() => handleDeleteClick(record.id)}
                                                />
                                                {record.status === 'draft' && (
                                                    <button
                                                        onClick={() => updateStatus(record.id, 'submit')}
                                                        className="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded"
                                                    >
                                                        Gửi BHXH
                                                    </button>
                                                )}
                                                {record.status === 'active' && (
                                                    <button
                                                        onClick={() => updateStatus(record.id, 'close')}
                                                        className="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded"
                                                    >
                                                        Chốt sổ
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
                title="Sửa hồ sơ BHXH"
                data={editingRecord}
                fields={insuranceFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa hồ sơ BHXH"
                message="Bạn có chắc chắn muốn xóa?"
            />
        </div>
    );
};

export default Insurance;
