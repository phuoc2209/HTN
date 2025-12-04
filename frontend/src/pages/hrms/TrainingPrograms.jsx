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

const statusClasses = {
    planned: 'bg-blue-100 text-blue-700',
    ongoing: 'bg-green-100 text-green-700',
    completed: 'bg-gray-200 text-gray-700',
    cancelled: 'bg-red-100 text-red-700'
};

const trainingTypeMap = {
    internal: 'Nội bộ',
    external: 'Bên ngoài',
    online: 'Trực tuyến',
    onsite: 'Trực tiếp'
};

const TrainingPrograms = () => {
    const [programs, setPrograms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({ search: '', status: '' });
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingProgram, setEditingProgram] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchPrograms = async () => {
        try {
            setLoading(true);
            setError(null);
            const params = {};
            if (filters.status) params.status = filters.status;
            const response = await api.get('/hrms/training-programs', { params });
            const data = response.data || response;
            setPrograms(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to fetch training programs:', err);
            setError(err.response?.data?.message || 'Không thể tải dữ liệu đào tạo');
            setPrograms([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrograms();
    }, [filters.status]);

    const handleEdit = (program) => {
        setEditingProgram(program);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/training-programs/${editingProgram.id}`, data);
            setShowEditModal(false);
            fetchPrograms();
            alert('Cập nhật chương trình thành công!');
        } catch (error) {
            console.error('Error updating program:', error);
            alert('Lỗi cập nhật!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/training-programs/${deletingId}`);
            setShowDeleteModal(false);
            fetchPrograms();
            alert('Xóa chương trình thành công!');
        } catch (error) {
            console.error('Error deleting program:', error);
            alert('Lỗi xóa!');
        }
    };

    const programFields = [
        { name: 'programName', label: 'Tên chương trình', type: 'text', required: true },
        {
            name: 'trainingType', label: 'Loại', type: 'select', required: true, options: [
                { value: 'internal', label: 'Nội bộ' },
                { value: 'external', label: 'Bên ngoài' },
                { value: 'online', label: 'Trực tuyến' },
                { value: 'onsite', label: 'Trực tiếp' }
            ]
        },
        { name: 'startDate', label: 'Ngày bắt đầu', type: 'date', required: true },
        { name: 'endDate', label: 'Ngày kết thúc', type: 'date' },
        { name: 'provider', label: 'Nhà cung cấp', type: 'text' },
        { name: 'location', label: 'Địa điểm', type: 'text' },
        { name: 'cost', label: 'Chi phí', type: 'number' },
        { name: 'description', label: 'Mô tả', type: 'textarea', fullWidth: true }
    ];

    const filteredPrograms = useMemo(() => {
        if (!filters.search.trim()) return programs;
        const keyword = filters.search.trim().toLowerCase();
        return programs.filter(item => {
            const name = item.programName?.toLowerCase() || '';
            const provider = item.provider?.toLowerCase() || '';
            const location = item.location?.toLowerCase() || '';
            return name.includes(keyword) || provider.includes(keyword) || location.includes(keyword);
        });
    }, [programs, filters.search]);

    const statusSummary = useMemo(() => {
        const counts = programs.reduce((acc, program) => {
            acc[program.status] = (acc[program.status] || 0) + 1;
            return acc;
        }, {});
        return [
            { label: 'Kế hoạch', value: counts.planned || 0, icon: '📅', gradient: 'from-blue-50 to-blue-100' },
            { label: 'Đang diễn ra', value: counts.ongoing || 0, icon: '🚀', gradient: 'from-green-50 to-green-100' },
            { label: 'Hoàn thành', value: counts.completed || 0, icon: '✅', gradient: 'from-gray-50 to-gray-100' },
            { label: 'Đã hủy', value: counts.cancelled || 0, icon: '❌', gradient: 'from-rose-50 to-rose-100' }
        ];
    }, [programs]);

    const costData = useMemo(() => (
        [...filteredPrograms]
            .filter(program => program.cost)
            .sort((a, b) => Number(b.cost) - Number(a.cost))
            .slice(0, 5)
            .map(program => ({
                name: program.programName,
                cost: Number(program.cost)
            }))
    ), [filteredPrograms]);

    const typeDistribution = useMemo(() => {
        const counts = filteredPrograms.reduce((acc, program) => {
            acc[program.trainingType] = (acc[program.trainingType] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).map(([type, value]) => ({
            name: trainingTypeMap[type] || type,
            value
        }));
    }, [filteredPrograms]);

    return (
        <div className="p-6 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
                    🎓 Trung tâm chương trình đào tạo
                </h1>
                <p className="text-gray-500 text-lg">
                    Áp dụng phong cách giao diện mới: thẻ thống kê, biểu đồ chi phí & phân bổ loại chương trình.
                </p>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex flex-col md:flex-row md:items-center gap-3 w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Tìm theo tên, nhà cung cấp, địa điểm..."
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                        className="w-full md:w-72 px-4 py-2 border border-gray-300 rounded-md"
                    />
                    <select
                        value={filters.status}
                        onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                        className="px-4 py-2 border border-gray-300 rounded-md"
                    >
                        <option value="">Tất cả trạng thái</option>
                        <option value="planned">Đang lập kế hoạch</option>
                        <option value="ongoing">Đang diễn ra</option>
                        <option value="completed">Đã hoàn thành</option>
                        <option value="cancelled">Đã hủy</option>
                    </select>
                    <button
                        onClick={fetchPrograms}
                        className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-md"
                    >
                        Tải lại
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statusSummary.map((card) => (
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
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Top chương trình theo chi phí</h3>
                            <p className="text-sm text-gray-500">Chỉ hiển thị tối đa 5 chương trình có chi phí cao nhất</p>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={costData} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="name" angle={-25} textAnchor="end" height={80} stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" tickFormatter={(value) => `${(value / 1_000_000).toFixed(0)}M`} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }} />
                            <Bar dataKey="cost" fill="url(#trainingCostGradient)" radius={[8, 8, 0, 0]} />
                            <defs>
                                <linearGradient id="trainingCostGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.9} />
                                    <stop offset="95%" stopColor="#fb923c" stopOpacity={0.2} />
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Phân bổ loại đào tạo</h3>
                    <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                            <Pie
                                data={typeDistribution}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={85}
                                paddingAngle={2}
                            >
                                {typeDistribution.map((entry, index) => (
                                    <Cell key={`cell-program-${index}`} fill={['#6366f1', '#f43f5e', '#22c55e', '#3b82f6'][index % 4]} stroke="#fff" strokeWidth={2} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 space-y-2 text-sm">
                        {typeDistribution.map((item, idx) => (
                            <div key={item.name} className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <span className="inline-block w-3 h-3 rounded-full" style={{ background: ['#6366f1', '#f43f5e', '#22c55e', '#3b82f6'][idx % 4] }}></span>
                                    <span>{item.name}</span>
                                </div>
                                <span className="font-semibold text-gray-900">{item.value}</span>
                            </div>
                        ))}
                    </div>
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
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Chương trình</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Loại</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thời gian</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Nhà cung cấp</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Địa điểm</th>
                                    <th className="px-4 py-3 text-right font-semibold text-gray-600">Chi phí</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Trạng thái</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Số lượng đăng ký</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredPrograms.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                                            Không có chương trình phù hợp với bộ lọc hiện tại.
                                        </td>
                                    </tr>
                                )}
                                {filteredPrograms.map(program => (
                                    <tr key={program.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-900">{program.programName}</div>
                                            <div className="text-xs text-gray-500">Người tạo: {program.creator?.name || '-'}</div>
                                        </td>
                                        <td className="px-4 py-3">{trainingTypeMap[program.trainingType] || program.trainingType}</td>
                                        <td className="px-4 py-3">
                                            {program.startDate ? new Date(program.startDate).toLocaleDateString('vi-VN') : '-'}
                                            {' - '}
                                            {program.endDate ? new Date(program.endDate).toLocaleDateString('vi-VN') : '-'}
                                        </td>
                                        <td className="px-4 py-3 text-gray-700">{program.provider || '-'}</td>
                                        <td className="px-4 py-3">{program.location || '-'}</td>
                                        <td className="px-4 py-3 text-right text-blue-600 font-semibold">
                                            {program.cost ? Number(program.cost).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) : '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 inline-flex text-xs font-semibold rounded-full ${statusClasses[program.status] || 'bg-gray-100 text-gray-700'}`}>
                                                {program.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-700">
                                            {program.enrollments?.length || 0}
                                        </td>
                                        <td className="px-4 py-3">
                                            <ActionButtons
                                                onEdit={() => handleEdit(program)}
                                                onDelete={() => handleDeleteClick(program.id)}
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
                title="Sửa chương trình đào tạo"
                data={editingProgram}
                fields={programFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa chương trình"
                message="Bạn có chắc chắn muốn xóa chương trình này?"
            />
        </div>
    );
};

export default TrainingPrograms;
