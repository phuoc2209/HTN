import React, { useEffect, useMemo, useState } from 'react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import { api } from '../../lib/api';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';
import ActionButtons from '../../components/shared/ActionButtons';

const severityColors = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-orange-100 text-orange-700',
    critical: 'bg-red-100 text-red-700'
};

const actionTypeLabels = {
    verbal_warning: 'Nhắc nhở miệng',
    written_warning: 'Cảnh cáo bằng văn bản',
    suspension: 'Đình chỉ',
    termination: 'Chấm dứt hợp đồng',
    other: 'Khác'
};

const DisciplinaryActions = () => {
    const [actions, setActions] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({ search: '' });
    const [showEditModal, setShowEditModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingAction, setEditingAction] = useState(null);
    const [deleteId, setDeleteId] = useState(null);

    const fetchActions = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/hrms/disciplinary-actions');
            setActions(response.data || response);
        } catch (err) {
            console.error('Failed to fetch disciplinary actions:', err);
            setError(err.response?.data?.message || 'Không thể tải dữ liệu kỷ luật');
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            const userData = response.data || response;
            // Handle both array and object with data property
            setUsers(Array.isArray(userData) ? userData : (userData.data || []));
        } catch (error) {
            console.error('Error fetching users:', error);
            setUsers([]);
        }
    };

    useEffect(() => {
        fetchActions();
        fetchUsers();
    }, []);

    const handleEdit = (action) => {
        setEditingAction(action);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/disciplinary-actions/${editingAction.id}`, data);
            setShowEditModal(false);
            fetchActions();
            alert('Cập nhật thành công!');
        } catch (error) {
            console.error('Error updating action:', error);
            alert('Lỗi cập nhật!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeleteId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/disciplinary-actions/${deleteId}`);
            setShowDeleteModal(false);
            fetchActions();
            alert('Xóa thành công!');
        } catch (error) {
            console.error('Error deleting action:', error);
            alert('Lỗi xóa!');
        }
    };

    const handleCreate = async (data) => {
        try {
            await api.post('/hrms/disciplinary-actions', data);
            setShowCreateModal(false);
            fetchActions();
            alert('Tạo kỷ luật thành công!');
        } catch (error) {
            console.error('Error creating action:', error);
            alert('Lỗi tạo kỷ luật!');
        }
    };

    const handleAcknowledge = async (id) => {
        try {
            await api.post(`/hrms/disciplinary-actions/${id}/acknowledge`, {
                acknowledgedByEmployee: true
            });
            fetchActions();
            alert('Đã xác nhận kỷ luật!');
        } catch (error) {
            console.error('Error acknowledging action:', error);
            alert('Lỗi xác nhận!');
        }
    };

    const actionFields = [
        {
            name: 'userId',
            label: 'Nhân viên',
            type: 'select',
            required: true,
            options: Array.isArray(users) ? users.map(u => ({ value: u.id, label: `${u.name} (${u.email})` })) : []
        },
        {
            name: 'actionType', label: 'Loại hành động', type: 'select', required: true, options: [
                { value: 'verbal_warning', label: 'Nhắc nhở miệng' },
                { value: 'written_warning', label: 'Cảnh cáo bằng văn bản' },
                { value: 'suspension', label: 'Đình chỉ' },
                { value: 'termination', label: 'Chấm dứt hợp đồng' },
                { value: 'other', label: 'Khác' }
            ]
        },
        { name: 'violationType', label: 'Hành vi vi phạm', type: 'text', required: true },
        { name: 'description', label: 'Mô tả chi tiết', type: 'textarea', required: true, fullWidth: true },
        { name: 'actionDate', label: 'Ngày', type: 'date', required: true },
        {
            name: 'severity', label: 'Mức độ', type: 'select', required: true, options: [
                { value: 'low', label: 'Thấp' },
                { value: 'medium', label: 'Trung bình' },
                { value: 'high', label: 'Cao' },
                { value: 'critical', label: 'Rất nghiêm trọng' }
            ]
        },
        { name: 'consequences', label: 'Hậu quả', type: 'textarea', fullWidth: true },
        { name: 'reason', label: 'Lý do', type: 'textarea', fullWidth: true },
        { name: 'impactOnSalary', label: 'Ảnh hưởng lương', type: 'checkbox', defaultValue: true },
        { name: 'penaltyAmount', label: 'Số tiền phạt (đ)', type: 'number', placeholder: '500000', dependsOn: 'impactOnSalary' },
        { name: 'appealNotes', label: 'Ghi chú kháng cáo', type: 'textarea', fullWidth: true }
    ];

    const filteredActions = useMemo(() => {
        return actions.filter(item => {
            const keyword = filters.search.trim().toLowerCase();
            const matchesSearch = !keyword ||
                item?.employee?.name?.toLowerCase().includes(keyword) ||
                item?.issuer?.name?.toLowerCase().includes(keyword) ||
                item?.violationType?.toLowerCase().includes(keyword);

            const matchesSeverity = !filters.severity || item.severity === filters.severity;

            return matchesSearch && matchesSeverity;
        });
    }, [actions, filters]);

    const severitySummary = useMemo(() => {
        const counts = filteredActions.reduce((acc, action) => {
            acc[action.severity] = (acc[action.severity] || 0) + 1;
            return acc;
        }, {});
        return [
            { label: 'Thấp', key: 'low', value: counts.low || 0, gradient: 'from-gray-50 to-gray-100', color: '#94a3b8' },
            { label: 'Trung bình', key: 'medium', value: counts.medium || 0, gradient: 'from-yellow-50 to-yellow-100', color: '#facc15' },
            { label: 'Cao', key: 'high', value: counts.high || 0, gradient: 'from-orange-50 to-orange-100', color: '#fb923c' },
            { label: 'Rất nghiêm trọng', key: 'critical', value: counts.critical || 0, gradient: 'from-red-50 to-red-100', color: '#f87171' }
        ];
    }, [filteredActions]);

    const actionTypeStats = useMemo(() => {
        const counts = filteredActions.reduce((acc, action) => {
            const key = actionTypeLabels[action.actionType] || action.actionType || 'Khác';
            acc[key] = (acc[key] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [filteredActions]);

    return (
        <div className="p-6 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent">
                    ⚖️ Trung tâm kỷ luật & tuân thủ
                </h1>
                <p className="text-gray-500 text-lg">
                    Thể hiện dữ liệu như module giao dịch: thẻ KPI, biểu đồ mức độ và bảng chi tiết.
                </p>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex flex-col md:flex-row md:items-center gap-3 w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Tìm theo nhân viên, hành vi vi phạm..."
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                        className="w-full md:w-72 px-4 py-2 border border-gray-300 rounded-md"
                    />
                    <select
                        value={filters.severity}
                        onChange={(e) => setFilters(prev => ({ ...prev, severity: e.target.value }))}
                        className="px-4 py-2 border border-gray-300 rounded-md"
                    >
                        <option value="">Tất cả mức độ</option>
                        <option value="low">Thấp</option>
                        <option value="medium">Trung bình</option>
                        <option value="high">Cao</option>
                        <option value="critical">Rất nghiêm trọng</option>
                    </select>
                    <button
                        onClick={fetchActions}
                        className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-md"
                    >
                        Tải lại
                    </button>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-4 py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white rounded-lg font-medium transition shadow-lg"
                >
                    ➕ Tạo kỷ luật mới
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {severitySummary.map((card) => (
                    <div key={card.key} className={`card p-5 bg-gradient-to-br ${card.gradient} border border-white shadow-lg`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">{card.label}</p>
                                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                            </div>
                            <span className="text-2xl">⚠️</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Phân bổ mức độ vi phạm</h3>
                    <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                            <Pie
                                data={severitySummary}
                                dataKey="value"
                                nameKey="label"
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={85}
                                paddingAngle={2}
                            >
                                {severitySummary.map((entry, index) => (
                                    <Cell key={`severity-cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Loại hành động phổ biến</h3>
                    <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={actionTypeStats}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" allowDecimals={false} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }} />
                            <Bar dataKey="value" fill="url(#disciplinaryGradient)" radius={[8, 8, 0, 0]} />
                            <defs>
                                <linearGradient id="disciplinaryGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#fb7185" stopOpacity={0.9} />
                                    <stop offset="95%" stopColor="#f97316" stopOpacity={0.3} />
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="card p-6">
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
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Nhân viên</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Loại hành động</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Hành vi vi phạm</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Ngày</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Mức độ</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Tiền phạt</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Trạng thái lương</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Người ban hành</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Trạng thái xác nhận</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Ghi chú</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredActions.length === 0 && (
                                    <tr>
                                        <td colSpan={11} className="px-4 py-6 text-center text-gray-500">
                                            Không có dữ liệu kỷ luật phù hợp.
                                        </td>
                                    </tr>
                                )}
                                {filteredActions.map(action => (
                                    <tr key={action.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-900">{action.employee?.name || '-'}</div>
                                            <div className="text-xs text-gray-500">{action.employee?.email}</div>
                                        </td>
                                        <td className="px-4 py-3">{actionTypeLabels[action.actionType] || action.actionType}</td>
                                        <td className="px-4 py-3 text-gray-700 max-w-xs">{action.violationType}</td>
                                        <td className="px-4 py-3">{action.actionDate ? new Date(action.actionDate).toLocaleDateString('vi-VN') : '-'}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 inline-flex text-xs font-semibold rounded-full ${severityColors[action.severity] || 'bg-gray-100 text-gray-700'}`}>
                                                {action.severity === 'low' ? 'Thấp' :
                                                    action.severity === 'medium' ? 'Trung bình' :
                                                        action.severity === 'high' ? 'Cao' : 'Rất nghiêm trọng'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {action.impactOnSalary && action.penaltyAmount > 0 ? (
                                                <span className="text-red-600 font-semibold">-{parseFloat(action.penaltyAmount || 0).toLocaleString()} đ</span>
                                            ) : (
                                                <span className="text-gray-400">Không phạt</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            {action.appliedToPayroll ? (
                                                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-semibold">
                                                    ✅ Đã áp dụng
                                                </span>
                                            ) : action.impactOnSalary && action.penaltyAmount > 0 ? (
                                                <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-semibold">
                                                    ⏳ Chờ áp dụng
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                                                    Không ảnh hưởng
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">{action.issuer?.name || '-'}</td>
                                        <td className="px-4 py-3">
                                            {action.acknowledgedByEmployee ? (
                                                <span className="text-green-600 font-medium">Đã xác nhận</span>
                                            ) : (
                                                <span className="text-gray-500">Chưa xác nhận</span>
                                            )}
                                            {action.acknowledgedAt && (
                                                <div className="text-xs text-gray-400">
                                                    {new Date(action.acknowledgedAt).toLocaleString('vi-VN')}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-gray-600 max-w-xs">
                                            {action.consequences || action.appealNotes || '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <ActionButtons
                                                    onEdit={() => handleEdit(action)}
                                                    onDelete={() => handleDeleteClick(action.id)}
                                                />
                                                {!action.acknowledgedByEmployee && (
                                                    <button
                                                        onClick={() => handleAcknowledge(action.id)}
                                                        className="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded"
                                                    >
                                                        Xác nhận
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
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSave={handleCreate}
                title="Tạo kỷ luật mới"
                data={{}}
                fields={actionFields}
            />

            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdate}
                title="Sửa kỷ luật"
                data={editingAction}
                fields={actionFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa hành động kỷ luật"
                message="Bạn có chắc chắn muốn xóa?"
            />
        </div>
    );
};

export default DisciplinaryActions;



