import React, { useEffect, useState, useMemo } from 'react';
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
import { api } from '../../lib/api';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';
import ActionButtons from '../../components/shared/ActionButtons';

const defaultForm = {
    user_id: '',
    contract_type: 'fixed_term',
    start_date: '',
    end_date: '',
    base_salary: '',
    note: ''
};

const formatDate = (value) => value ? new Date(value).toLocaleDateString('vi-VN') : '-';

const Contracts = () => {
    const [contracts, setContracts] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [form, setForm] = useState(defaultForm);
    const [loading, setLoading] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showRenewModal, setShowRenewModal] = useState(false);
    const [editingContract, setEditingContract] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [renewingId, setRenewingId] = useState(null);

    const fetchContracts = async () => {
        try {
            setLoading(true);
            const response = await api.get('/hrms/contracts');
            setContracts(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Failed to load contracts:', error);
            setContracts([]);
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
        fetchContracts();
        fetchEmployees();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!form.user_id || !form.start_date) return;
        try {
            await api.post(`/hrms/employees/${form.user_id}/contracts`, {
                contract_type: form.contract_type,
                start_date: form.start_date,
                end_date: form.end_date || null,
                base_salary: form.base_salary ? Number(form.base_salary) : 0,
                note: form.note
            });
            setForm(defaultForm);
            fetchContracts();
        } catch (error) {
            console.error('Failed to create contract:', error);
        }
    };

    const handleEdit = (contract) => {
        setEditingContract(contract);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/contracts/${editingContract.id}`, data);
            setShowEditModal(false);
            fetchContracts();
            alert('Cập nhật hợp đồng thành công!');
        } catch (error) {
            console.error('Error updating contract:', error);
            alert('Lỗi cập nhật hợp đồng!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/contracts/${deletingId}`);
            setShowDeleteModal(false);
            fetchContracts();
            alert('Xóa hợp đồng thành công!');
        } catch (error) {
            console.error('Error deleting contract:', error);
            alert('Lỗi xóa hợp đồng!');
        }
    };

    const handleRenewClick = (id) => {
        setRenewingId(id);
        setShowRenewModal(true);
    };

    const handleRenew = async (data) => {
        try {
            // Transform camelCase to snake_case for backend
            const payload = {
                start_date: data.startDate || data.start_date,
                end_date: data.endDate || data.end_date,
                base_salary: data.baseSalary || data.base_salary,
                allowances: data.allowances,
                note: data.note
            };

            await api.post(`/hrms/contracts/${renewingId}/renew`, payload);
            setShowRenewModal(false);
            fetchContracts();
            alert('Gia hạn hợp đồng thành công!');
        } catch (error) {
            console.error('Error renewing contract:', error);
            alert(error.response?.data?.message || 'Lỗi gia hạn hợp đồng!');
        }
    };

    const contractFields = [
        {
            name: 'contract_type', label: 'Loại hợp đồng', type: 'select', required: true, options: [
                { value: 'probation', label: 'Thử việc' },
                { value: 'fixed_term', label: 'Xác định thời hạn' },
                { value: 'indefinite', label: 'Không thời hạn' },
                { value: 'consultant', label: 'Tư vấn' },
                { value: 'internship', label: 'Thực tập' }
            ]
        },
        { name: 'start_date', label: 'Ngày bắt đầu', type: 'date', required: true },
        { name: 'end_date', label: 'Ngày kết thúc', type: 'date' },
        { name: 'base_salary', label: 'Lương cơ bản', type: 'number' },
        { name: 'note', label: 'Ghi chú', type: 'textarea', fullWidth: true }
    ];

    const renewFields = [
        { name: 'start_date', label: 'Ngày bắt đầu mới', type: 'date', required: true },
        { name: 'end_date', label: 'Ngày kết thúc mới', type: 'date', required: true },
        { name: 'base_salary', label: 'Lương mới', type: 'number' },
        { name: 'note', label: 'Ghi chú', type: 'textarea', fullWidth: true }
    ];

    const summaryCards = useMemo(() => {
        const counts = contracts.reduce((acc, contract) => {
            acc[contract.status] = (acc[contract.status] || 0) + 1;
            return acc;
        }, {});
        return [
            { label: 'Đang hiệu lực', value: counts.active || 0, icon: '✅', gradient: 'from-green-50 to-green-100' },
            { label: 'Bản nháp', value: counts.draft || 0, icon: '✏️', gradient: 'from-yellow-50 to-yellow-100' },
            { label: 'Hết hạn', value: counts.expired || 0, icon: '⏰', gradient: 'from-rose-50 to-rose-100' },
            { label: 'Đang chờ', value: counts.cancelled || 0, icon: '🕑', gradient: 'from-blue-50 to-blue-100' }
        ];
    }, [contracts]);

    const statusDistribution = useMemo(() => summaryCards.map(card => ({
        name: card.label,
        value: card.value,
        color:
            card.label === 'Đang hiệu lực' ? '#22c55e' :
                card.label === 'Bản nháp' ? '#eab308' :
                    card.label === 'Hết hạn' ? '#ef4444' :
                        '#3b82f6'
    })), [summaryCards]);

    const typeDistribution = useMemo(() => {
        const counts = contracts.reduce((acc, contract) => {
            acc[contract.contract_type] = (acc[contract.contract_type] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [contracts]);

    return (
        <div className="p-6 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">
                    📄 Trung tâm hợp đồng lao động
                </h1>
                <p className="text-lg text-gray-500">
                    Giao diện được nâng cấp giống module giao dịch: thẻ KPI, biểu đồ trực quan và form thao tác nhanh.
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
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Tạo hợp đồng mới</h3>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <select
                            name="user_id"
                            value={form.user_id}
                            onChange={handleChange}
                            className="px-4 py-2 border rounded-md"
                            required
                        >
                            <option value="">Chọn nhân viên</option>
                            {employees.map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                    {emp.name} ({emp.employee_code})
                                </option>
                            ))}
                        </select>
                        <select
                            name="contract_type"
                            value={form.contract_type}
                            onChange={handleChange}
                            className="px-4 py-2 border rounded-md"
                        >
                            <option value="probation">Thử việc</option>
                            <option value="fixed_term">Xác định thời hạn</option>
                            <option value="indefinite">Không thời hạn</option>
                            <option value="consultant">Tư vấn</option>
                            <option value="internship">Thực tập</option>
                        </select>
                        <input
                            type="date"
                            name="start_date"
                            value={form.start_date}
                            onChange={handleChange}
                            className="px-4 py-2 border rounded-md"
                            required
                        />
                        <input
                            type="date"
                            name="end_date"
                            value={form.end_date}
                            onChange={handleChange}
                            className="px-4 py-2 border rounded-md"
                        />
                        <input
                            type="number"
                            name="base_salary"
                            placeholder="Lương cơ bản"
                            value={form.base_salary}
                            onChange={handleChange}
                            className="px-4 py-2 border rounded-md md:col-span-2"
                        />
                        <input
                            type="text"
                            name="note"
                            placeholder="Ghi chú"
                            value={form.note}
                            onChange={handleChange}
                            className="px-4 py-2 border rounded-md md:col-span-2"
                        />
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md md:col-span-4"
                        >
                            Tạo hợp đồng
                        </button>
                    </form>
                </div>

                <div className="card p-6 space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Trạng thái hợp đồng</h3>
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie
                                    data={statusDistribution}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={80}
                                    paddingAngle={2}
                                >
                                    {statusDistribution.map((entry, index) => (
                                        <Cell key={`cell-status-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Loại hợp đồng phổ biến</h3>
                        <ResponsiveContainer width="100%" height={180}>
                            <BarChart data={typeDistribution}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="name" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }} />
                                <Bar dataKey="value" fill="url(#contractGradient)" radius={[6, 6, 0, 0]} />
                                <defs>
                                    <linearGradient id="contractGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.9} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.3} />
                                    </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="card p-6">
                {loading ? (
                    <div className="text-gray-500 py-8 text-center">Đang tải dữ liệu hợp đồng...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Nhân viên</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Loại hợp đồng</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Hiệu lực</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Lương</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Phiên bản</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Trạng thái</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {contracts.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                                            Chưa có hợp đồng nào.
                                        </td>
                                    </tr>
                                )}
                                {contracts.map((contract) => (
                                    <tr key={contract.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-900">{contract.employee?.name}</div>
                                            <div className="text-xs text-gray-500">{contract.employee?.email}</div>
                                        </td>
                                        <td className="px-4 py-3 capitalize">{contract.contract_type}</td>
                                        <td className="px-4 py-3">
                                            {formatDate(contract.start_date)} - {formatDate(contract.end_date)}
                                        </td>
                                        <td className="px-4 py-3 text-blue-600 font-semibold">
                                            {contract.base_salary ? `${Number(contract.base_salary).toLocaleString('vi-VN')} đ` : '-'}
                                        </td>
                                        <td className="px-4 py-3">#{contract.version}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs ${contract.status === 'active' ? 'bg-green-100 text-green-800' :
                                                contract.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                                                    contract.status === 'expired' ? 'bg-red-100 text-red-700' :
                                                        'bg-gray-100 text-gray-700'
                                                }`}>
                                                {contract.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <ActionButtons
                                                    onEdit={() => handleEdit(contract)}
                                                    onDelete={() => handleDeleteClick(contract.id)}
                                                />
                                                {contract.status === 'active' && (
                                                    <button
                                                        onClick={() => handleRenewClick(contract.id)}
                                                        className="px-2 py-1 text-xs text-green-600 hover:bg-green-50 rounded"
                                                    >
                                                        Gia hạn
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
                title="Sửa hợp đồng"
                data={editingContract}
                fields={contractFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa hợp đồng"
                message="Bạn có chắc chắn muốn xóa hợp đồng này?"
            />

            <EditModal
                isOpen={showRenewModal}
                onClose={() => setShowRenewModal(false)}
                onSave={handleRenew}
                title="Gia hạn hợp đồng"
                data={{}}
                fields={renewFields}
            />
        </div>
    );
};

export default Contracts;

