import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import DataTable from '../../components/shared/DataTable';
import ExtensibleModal from '../../components/shared/ExtensibleModal';
import ProjectActions from '../../components/shared/ProjectActions';
import Button from '../../components/shared/UI/Button';

const projectColumns = [
    { key: 'code', title: 'Mã dự án' },
    { key: 'name', title: 'Tên dự án' },
    {
        key: 'status', title: 'Trạng thái', render: (val) => (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${val === 'open' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                {val === 'open' ? 'Mở' : 'Đóng'}
            </span>
        )
    },
    { key: 'budget_amount', title: 'Ngân sách', render: (val) => Number(val || 0).toLocaleString('vi-VN') + ' VNĐ' },
    {
        key: 'pm_user_id', title: 'Quản lý dự án', render: (val, row) => {
            return row.pm_user_name || 'Chưa phân công';
        }
    },
    { key: 'start_date', title: 'Ngày bắt đầu' },
    { key: 'end_date', title: 'Ngày kết thúc' },
];

export default function ProjectsPage() {
    console.log('🚀🚀🚀 ProjectsPage RELOADED - NEW VERSION 3.0 🚀🚀🚀');
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const [pmFilter, setPmFilter] = useState('all');
    const [selectedProjects, setSelectedProjects] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [minBudget, setMinBudget] = useState('');
    const [maxBudget, setMaxBudget] = useState('');
    const [selectedProjectId, setSelectedProjectId] = useState(null);
    const [showTransactions, setShowTransactions] = useState(false);

    useEffect(() => {
        loadProjects();
        loadUsers();
    }, []);

    useEffect(() => {
        loadProjects();
    }, [statusFilter, pmFilter, searchTerm, startDate, endDate, minBudget, maxBudget]);

    const loadProjects = async () => {
        setLoading(true);
        try {
            let endpoint = '/projects';
            const params = new URLSearchParams();

            if (statusFilter !== 'all') {
                params.append('status', statusFilter);
            }
            if (pmFilter !== 'all') {
                params.append('pm_user_id', pmFilter);
            }
            if (searchTerm) {
                params.append('search', searchTerm);
            }
            if (startDate) {
                params.append('start_date', startDate);
            }
            if (endDate) {
                params.append('end_date', endDate);
            }
            if (minBudget) {
                params.append('min_budget', minBudget);
            }
            if (maxBudget) {
                params.append('max_budget', maxBudget);
            }

            if (params.toString()) {
                endpoint += '?' + params.toString();
            }

            const res = await apiFetch(endpoint);
            if (res.success) setProjects(res.data);
        } catch (e) {
            console.error('Lỗi tải dự án');
        } finally {
            setLoading(false);
        }
    };

    const loadUsers = async () => {
        try {
            const res = await apiFetch('/users');
            if (res.success) {
                const pmUsers = res.data.filter(user =>
                    user.role === 'project_manager' || user.role === 'admin'
                );
                setUsers(pmUsers);
            }
        } catch (e) {
            console.error('Lỗi tải người dùng');
        }
    };

    const getEndpoint = () => {
        let endpoint = '/projects';
        const params = new URLSearchParams();

        if (statusFilter !== 'all') {
            params.append('status', statusFilter);
        }
        if (pmFilter !== 'all') {
            if (pmFilter === 'null') {
                params.append('pm_user_id', 'null');
            } else {
                params.append('pm_user_id', pmFilter);
            }
        }
        if (searchTerm) {
            params.append('search', searchTerm);
        }
        if (startDate) {
            params.append('start_date', startDate);
        }
        if (endDate) {
            params.append('end_date', endDate);
        }
        if (minBudget) {
            params.append('min_budget', minBudget);
        }
        if (maxBudget) {
            params.append('max_budget', maxBudget);
        }

        if (params.toString()) {
            endpoint += '?' + params.toString();
        }

        return endpoint;
    };

    const handleCreate = () => {
        setEditingProject(null);
        setShowModal(true);
    };

    const handleEdit = (project) => {
        setEditingProject(project);
        setShowModal(true);
    };

    const handleSave = async (formData) => {
        try {
            if (editingProject) {
                await apiFetch(`/projects/${editingProject.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(formData)
                });
            } else {
                await apiFetch('/projects', {
                    method: 'POST',
                    body: JSON.stringify(formData)
                });
            }
            setShowModal(false);
            loadProjects();
        } catch (e) {
            console.error('Lỗi lưu dự án');
        }
    };

    const handleProjectSelect = (projectId) => {
        console.log('🎯 Project selected, showing transactions for:', projectId);
        console.log('🎯 Current showTransactions:', showTransactions);
        console.log('🎯 Current selectedProjectId:', selectedProjectId);
        setSelectedProjectId(projectId);
        setShowTransactions(true);
        console.log('🎯 After setting - showTransactions will be true, selectedProjectId will be:', projectId);
    };

    const clearFilters = () => {
        setStatusFilter('all');
        setPmFilter('all');
        setSearchTerm('');
        setStartDate('');
        setEndDate('');
        setMinBudget('');
        setMaxBudget('');
    };

    return (
        <div className="p-6 space-y-8">
            {/* Enhanced Header Section */}
            <div className="text-center">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                    🚀 Quản lý Dự án
                </h1>
                <p className="mt-3 text-lg text-gray-600">Theo dõi và quản lý các dự án</p>
                <div className="mt-4 flex justify-center">
                    <div className="bg-gradient-to-r from-green-50 to-blue-50 px-6 py-3 rounded-full border border-green-200">
                        <span className="text-sm font-medium text-green-700">
                            📊 Quản lý dự án hiệu quả
                        </span>
                    </div>
                </div>
            </div>

            {/* Enhanced Action Bar */}
            <div className="bg-gradient-to-r from-white to-gray-50 p-6 rounded-xl shadow-lg border border-gray-200">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-xl">🎯</span>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Thao tác nhanh</h3>
                            <p className="text-sm text-gray-600">Tạo và quản lý dự án</p>
                        </div>
                    </div>
                    <Button
                        onClick={handleCreate}
                        className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 px-6 py-3 text-lg"
                    >
                        ➕ Tạo dự án mới
                    </Button>
                </div>
            </div>

            {/* Enhanced Search and Filters */}
            <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl shadow-lg">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <span className="text-2xl">🔍</span>
                        <h3 className="text-lg font-semibold text-gray-900">Tìm kiếm & Bộ lọc</h3>
                    </div>
                </div>
                <div className="p-6">

                    {/* Search */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Tìm kiếm
                        </label>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Tìm theo tên hoặc mã dự án..."
                            className="input-field"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Trạng thái
                            </label>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="input-field"
                            >
                                <option value="all">Tất cả</option>
                                <option value="open">Mở</option>
                                <option value="closed">Đóng</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Quản lý dự án
                            </label>
                            <select
                                value={pmFilter}
                                onChange={(e) => setPmFilter(e.target.value)}
                                className="input-field"
                            >
                                <option value="all">Tất cả</option>
                                <option value="null">Chưa phân công</option>
                                {users.map(user => (
                                    <option key={user.id} value={user.id}>
                                        {user.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Ngày bắt đầu từ
                            </label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="input-field"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Ngày kết thúc đến
                            </label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="input-field"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Ngân sách tối thiểu (VNĐ)
                            </label>
                            <input
                                type="number"
                                value={minBudget}
                                onChange={(e) => setMinBudget(e.target.value)}
                                placeholder="0"
                                className="input-field"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Ngân sách tối đa (VNĐ)
                            </label>
                            <input
                                type="number"
                                value={maxBudget}
                                onChange={(e) => setMaxBudget(e.target.value)}
                                placeholder="Không giới hạn"
                                className="input-field"
                            />
                        </div>

                        <div className="flex items-end">
                            <Button
                                onClick={clearFilters}
                                variant="secondary"
                                className="w-full"
                            >
                                🔄 Xóa bộ lọc
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Project Actions */}
            <ProjectActions
                selectedProjects={selectedProjects}
                onComplete={() => {
                    setSelectedProjects([]);
                    loadProjects();
                }}
            />

            {/* Enhanced Data Table */}
            <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-green-50 to-blue-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <span className="text-2xl">📊</span>
                            <h3 className="text-lg font-semibold text-gray-900">Danh sách dự án</h3>
                        </div>
                        <div className="flex items-center space-x-2 bg-blue-100 px-4 py-2 rounded-full">
                            <span className="text-lg">💡</span>
                            <span className="text-sm font-medium text-blue-800">
                                Click vào dự án để xem giao dịch đã gán
                            </span>
                        </div>
                    </div>
                </div>
                <DataTable
                    endpoint={getEndpoint()}
                    columns={projectColumns}
                    onRowSelect={handleProjectSelect}
                    onSelectionChange={setSelectedProjects}
                    selectable={true}
                />
            </div>

            {/* Enhanced Project Transactions */}
            {console.log('🔍 Render check - showTransactions:', showTransactions, 'selectedProjectId:', selectedProjectId)}
            {showTransactions && selectedProjectId && (
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-xl shadow-lg">
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-purple-200">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-3">
                                <span className="text-2xl">💳</span>
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Giao dịch của dự án
                                </h3>
                            </div>
                            <Button
                                onClick={() => {
                                    setShowTransactions(false);
                                    setSelectedProjectId(null);
                                }}
                                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                            >
                                ✕ Đóng
                            </Button>
                        </div>
                    </div>
                    <div className="p-4">
                        <div className="mb-4 text-sm text-gray-600">
                            💡 <strong>Lưu ý:</strong> Chỉ hiển thị các giao dịch đã được gán vào dự án này thông qua chức năng "Gán giao dịch" trong tab Giao dịch.
                        </div>
                        <DataTable
                            endpoint={`/transactions?project_id=${selectedProjectId}`}
                            enablePagination={true}
                            itemsPerPage={20}
                            columns={[
                                {
                                    key: 'value_date',
                                    title: 'Ngày hiệu lực',
                                    render: (val) => {
                                        if (!val) return '';
                                        return new Date(val).toLocaleDateString('vi-VN');
                                    }
                                },
                                {
                                    key: 'transaction_date',
                                    title: 'Ngày giao dịch',
                                    render: (val) => {
                                        if (!val) return '';
                                        const date = new Date(val);
                                        return date.toLocaleString('vi-VN', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            second: '2-digit'
                                        });
                                    }
                                },
                                { key: 'ref_no', title: 'Số GD' },
                                {
                                    key: 'description',
                                    title: 'Nội dung giao dịch',
                                    render: (val) => (
                                        <div className="max-w-xs truncate" title={val}>{val}</div>
                                    )
                                },
                                {
                                    key: 'amount_withdrawn',
                                    title: 'Số tiền rút ra',
                                    render: (val) => val ? Number(val).toLocaleString('vi-VN') + ' VNĐ' : ''
                                },
                                {
                                    key: 'amount_deposited',
                                    title: 'Số tiền gửi vào',
                                    render: (val) => val ? Number(val).toLocaleString('vi-VN') + ' VNĐ' : ''
                                },
                                {
                                    key: 'balance',
                                    title: 'Số dư',
                                    render: (val) => val ? Number(val).toLocaleString('vi-VN') + ' VNĐ' : ''
                                },
                                { key: 'counterparty', title: 'Tên TK đối ứng' },
                                { key: 'counterpart_account', title: 'TK đối ứng' },
                                {
                                    key: 'status',
                                    title: 'Trạng thái',
                                    render: (val) => (
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${val === 'assigned' ? 'bg-green-100 text-green-800' :
                                            val === 'reconciled' ? 'bg-blue-100 text-blue-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                            {val === 'assigned' ? 'Đã gán' :
                                                val === 'reconciled' ? 'Đã đối soát' : 'Mới'}
                                        </span>
                                    )
                                },
                            ]}
                        />
                    </div>
                </div>
            )}

            <ExtensibleModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingProject ? 'Chỉnh sửa dự án' : 'Tạo dự án mới'}
                size="lg"
            >
                <ProjectForm
                    project={editingProject}
                    users={users}
                    onSave={handleSave}
                    onCancel={() => setShowModal(false)}
                />
            </ExtensibleModal>
        </div>
    );
}

function ProjectForm({ project, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        code: project?.code || '',
        name: project?.name || '',
        status: project?.status || 'open',
        budget_amount: project?.budget_amount || 0,
        start_date: project?.start_date || '',
        end_date: project?.end_date || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mã dự án</label>
                    <input
                        type="text"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        className="input-field"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tên dự án</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="input-field"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngân sách</label>
                    <input
                        type="number"
                        value={formData.budget_amount}
                        onChange={(e) => setFormData({ ...formData, budget_amount: e.target.value })}
                        className="input-field"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                    <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="input-field"
                    >
                        <option value="open">Mở</option>
                        <option value="closed">Đóng</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày bắt đầu</label>
                    <input
                        type="date"
                        value={formData.start_date}
                        onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                        className="input-field"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày kết thúc</label>
                    <input
                        type="date"
                        value={formData.end_date}
                        onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                        className="input-field"
                    />
                </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" onClick={onCancel} variant="secondary">
                    Hủy
                </Button>
                <Button type="submit" className="btn-primary">
                    Lưu
                </Button>
            </div>
        </form>
    );
}
