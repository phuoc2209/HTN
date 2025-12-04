import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import DataTable from '../../components/shared/DataTable';
import Button from '../../components/shared/UI/Button';
import Select from '../../components/shared/UI/Select';
import ProjectTabs from '../../components/shared/ProjectTabs';
import AuditTrail from '../../components/shared/AuditTrail';

const transactionColumns = [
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
];

export default function ProjectDetail() {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [pnlData, setPnlData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [users, setUsers] = useState([]);
    const [selectedPM, setSelectedPM] = useState('');

    useEffect(() => {
        loadProject();
        loadPnL();
        loadUsers();
    }, [id]);

    useEffect(() => {
        if (project?.pm_user_id) {
            setSelectedPM(project.pm_user_id.toString());
        }
    }, [project]);

    const loadProject = async () => {
        console.log('Loading project with ID:', id);
        try {
            const res = await apiFetch(`/projects/${id}`);
            console.log('Project API response:', res);
            if (res.success) {
                setProject(res.data);
                console.log('Project data set:', res.data);
            } else {
                console.error('API returned success: false', res);
            }
        } catch (e) {
            console.error('Lỗi tải dự án:', e);
        } finally {
            setLoading(false);
        }
    };

    const handleCloseProject = async () => {
        const confirmed = window.confirm('Bạn có chắc muốn đóng dự án này?');
        if (!confirmed) return;

        try {
            await apiFetch(`/projects/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ status: 'closed' })
            });
            alert('Đã đóng dự án thành công!');
            loadProject(); // Reload project data
        } catch (e) {
            console.error('Lỗi đóng dự án:', e);
            alert('Lỗi đóng dự án: ' + (e.response?.data?.message || e.message));
        }
    };

    const handleOpenProject = async () => {
        try {
            await apiFetch(`/projects/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ status: 'open' })
            });
            alert('Đã mở lại dự án thành công!');
            loadProject(); // Reload project data
        } catch (e) {
            console.error('Lỗi mở dự án:', e);
            alert('Lỗi mở dự án: ' + (e.response?.data?.message || e.message));
        }
    };

    const loadUsers = async () => {
        try {
            const res = await apiFetch('/users');
            if (res.success) {
                const pmUsers = res.data.filter(user => {
                    const userRoles = Array.isArray(user.role) ? user.role : [user.role];
                    return userRoles.includes('project_manager') || userRoles.includes('admin');
                });
                setUsers(pmUsers);
            }
        } catch (e) {
            console.error('Lỗi tải danh sách người dùng');
        }
    };

    const handleAssignPM = async () => {
        try {
            await apiFetch(`/projects/${id}`, {
                method: 'PUT',
                body: JSON.stringify({
                    pm_user_id: selectedPM ? parseInt(selectedPM) : null
                })
            });
            alert('Đã phân công PM thành công!');
            loadProject(); // Reload project data
        } catch (e) {
            console.error('Lỗi phân công PM:', e);
            alert('Lỗi phân công PM: ' + (e.response?.data?.message || e.message));
        }
    };

    const loadPnL = async () => {
        try {
            const res = await apiFetch(`/reports/project-pnl?project_id=${id}`);
            if (res.success) setPnlData(res.data);
        } catch (e) {
            console.error('Lỗi tải báo cáo P&L');
        }
    };

    console.log('ProjectDetail render - loading:', loading, 'project:', project, 'id:', id);

    if (loading) {
        console.log('Showing loading state');
        return (
            <div className="p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="h-24 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!project) {
        console.log('No project found, showing error state');
        return (
            <div className="p-6">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900">Không tìm thấy dự án</h1>
                    <p className="text-gray-600 mt-2">ID dự án: {id}</p>
                    <Button onClick={() => window.history.back()} className="mt-4">
                        Quay lại
                    </Button>
                </div>
            </div>
        );
    }

    console.log('Rendering project detail for project:', project);

    return (
        <div className="p-6">
            <div className="mb-8">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
                        <p className="mt-2 text-gray-600">Mã dự án: {project.code}</p>
                        <div className="mt-4 flex items-center space-x-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${project.status === 'open'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                                }`}>
                                {project.status === 'open' ? 'Đang mở' : 'Đã đóng'}
                            </span>
                            <span className="text-sm text-gray-500">
                                Ngân sách: {Number(project.budget_amount || 0).toLocaleString('vi-VN')} VNĐ
                            </span>
                            <span className="text-sm text-gray-500">
                                PM: {project.pm_user_name || 'Chưa phân công'}
                            </span>
                        </div>

                        {/* PM Assignment */}
                        <div className="mt-4 flex items-center space-x-3">
                            <Select
                                value={selectedPM}
                                onChange={setSelectedPM}
                                placeholder="Chọn PM"
                                options={[
                                    { value: '', label: 'Chưa phân công' },
                                    ...users.map(user => ({
                                        value: user.id,
                                        label: user.name
                                    }))
                                ]}
                            />
                            <Button
                                onClick={handleAssignPM}
                                variant="secondary"
                                size="sm"
                            >
                                👤 Phân công PM
                            </Button>
                        </div>
                    </div>
                    <div className="flex space-x-3">
                        <Button
                            onClick={handleCloseProject}
                            disabled={project.status === 'closed'}
                            className={project.status === 'closed' ? 'bg-gray-400' : 'bg-red-500 hover:bg-red-600 text-white'}
                        >
                            🔒 Đóng dự án
                        </Button>
                        <Button
                            onClick={handleOpenProject}
                            disabled={project.status === 'open'}
                            className={project.status === 'open' ? 'bg-gray-400' : 'bg-green-500 hover:bg-green-600 text-white'}
                        >
                            🔓 Mở dự án
                        </Button>
                        <Button onClick={() => window.history.back()} variant="secondary">
                            ← Quay lại
                        </Button>
                    </div>
                </div>
            </div>

            <ProjectTabs activeTab={activeTab} onTabChange={setActiveTab} />

            {activeTab === 'overview' && (
                <div className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="card p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                        <span className="text-green-600 text-lg">💰</span>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-500">Tổng Thu</p>
                                    <p className="text-2xl font-semibold text-green-600">
                                        {Number(pnlData?.income || 0).toLocaleString('vi-VN')} VNĐ
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="card p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                                        <span className="text-red-600 text-lg">💸</span>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-500">Tổng Chi</p>
                                    <p className="text-2xl font-semibold text-red-600">
                                        {Number(pnlData?.expense || 0).toLocaleString('vi-VN')} VNĐ
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="card p-6">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <span className="text-blue-600 text-lg">📊</span>
                                    </div>
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-500">Lợi nhuận</p>
                                    <p className={`text-2xl font-semibold ${(pnlData?.profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                                        }`}>
                                        {Number(pnlData?.profit || 0).toLocaleString('vi-VN')} VNĐ
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'transactions' && (
                <div className="mt-6">
                    <div className="card">
                        <DataTable
                            endpoint={`/transactions?project_id=${id}&limit=100`}
                            columns={transactionColumns}
                        />
                    </div>
                </div>
            )}

            {activeTab === 'attachments' && (
                <div className="mt-6">
                    <div className="card p-12 text-center">
                        <span className="text-6xl mb-4 block">📎</span>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Tài liệu đính kèm</h3>
                        <p className="text-gray-600">Chức năng đang được phát triển</p>
                    </div>
                </div>
            )}

            {activeTab === 'audit' && (
                <div className="mt-6">
                    <AuditTrail objectType="projects" objectId={id} />
                </div>
            )}
        </div>
    );
}