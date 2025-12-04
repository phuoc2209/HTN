import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import DataTable from '../../components/shared/DataTable';
import Button from '../../components/shared/UI/Button';

const projectColumns = [
    { key: 'code', title: 'Mã dự án' },
    { key: 'name', title: 'Tên dự án' },
    { key: 'status', title: 'Trạng thái', render: (val) => val === 'open' ? 'Mở' : 'Đóng' },
    { key: 'income', title: 'Doanh thu', render: (val) => Number(val || 0).toLocaleString('vi-VN') + ' VNĐ' },
    { key: 'expense', title: 'Chi phí', render: (val) => Number(val || 0).toLocaleString('vi-VN') + ' VNĐ' },
    {
        key: 'profit', title: 'Lợi nhuận', render: (val) => {
            const profit = Number(val || 0);
            return (
                <span className={`font-medium ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {profit.toLocaleString('vi-VN')} VNĐ
                </span>
            );
        }
    },
];

export default function ProjectDashboard() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        setLoading(true);
        try {
            const res = await apiFetch('/reports/projects-summary');
            if (res.success) setProjects(res.data);
        } catch (e) {
            console.error('Lỗi tải dự án');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard Dự án</h1>
                <p className="mt-2 text-gray-600">Tổng quan hiệu suất các dự án</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="card p-6">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                <span className="text-blue-600 text-lg">📁</span>
                            </div>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500">Tổng dự án</p>
                            <p className="text-2xl font-semibold text-gray-900">{projects.length}</p>
                        </div>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                <span className="text-green-600 text-lg">🚀</span>
                            </div>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500">Dự án hoạt động</p>
                            <p className="text-2xl font-semibold text-gray-900">
                                {projects.filter(p => p.status === 'open').length}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card p-6">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                <span className="text-green-600 text-lg">💰</span>
                            </div>
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-500">Tổng doanh thu</p>
                            <p className="text-2xl font-semibold text-gray-900">
                                {Number(projects.reduce((sum, p) => sum + (p.income || 0), 0)).toLocaleString('vi-VN')} VNĐ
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
                            <p className="text-sm font-medium text-gray-500">Tổng lợi nhuận</p>
                            <p className="text-2xl font-semibold text-gray-900">
                                {Number(projects.reduce((sum, p) => sum + (p.profit || 0), 0)).toLocaleString('vi-VN')} VNĐ
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                <DataTable
                    endpoint="/reports/projects-summary"
                    columns={projectColumns}
                    onRowSelect={(id) => navigate(`/projects/${id}`)}
                />
            </div>
        </div>
    );
}
