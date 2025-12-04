import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import DashboardChart from '../../components/shared/DashboardChart';
import DashboardCharts from '../../components/shared/Charts/DashboardCharts';
import StatsCards from '../../components/shared/Charts/StatsCards';
import Button from '../../components/shared/UI/Button';

export default function Dashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalTransactions: 0,
        pendingTransactions: 0,
        totalProjects: 0,
        activeProjects: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const dashboardData = await apiFetch('/reports/dashboard');
            if (dashboardData.success) {
                setStats({
                    totalTransactions: dashboardData.data.totalTransactions,
                    pendingTransactions: dashboardData.data.pendingTransactions,
                    totalProjects: dashboardData.data.totalProjects,
                    activeProjects: dashboardData.data.activeProjects
                });
            }
        } catch (e) {
            console.error('Lỗi tải thống kê');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6 space-y-8">
                {/* Header Loading */}
                <div className="text-center">
                    <div className="h-12 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-1/3 mx-auto animate-pulse mb-4"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto animate-pulse mb-4"></div>
                    <div className="h-8 bg-gray-100 rounded-full w-1/4 mx-auto animate-pulse"></div>
                </div>

                {/* Stats Cards Loading */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="card p-6 bg-gradient-to-br from-gray-50 to-gray-100 animate-pulse">
                            <div className="flex items-center justify-between mb-4">
                                <div className="space-y-2 flex-1">
                                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                                </div>
                                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                                <div className="bg-gray-300 h-1.5 rounded-full animate-pulse" style={{ width: `${Math.random() * 100}%` }}></div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Charts Loading */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    <div className="xl:col-span-2 space-y-6">
                        <div className="text-center">
                            <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto animate-pulse mb-2"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto animate-pulse"></div>
                        </div>
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="card p-6 bg-gradient-to-br from-gray-50 to-gray-100">
                                    <div className="flex items-center mb-6">
                                        <div className="w-10 h-10 bg-gray-200 rounded-lg animate-pulse mr-3"></div>
                                        <div className="h-6 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                                    </div>
                                    <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sidebar Loading */}
                    <div className="space-y-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="card p-6 bg-gradient-to-br from-gray-50 to-gray-100">
                                <div className="flex items-center mb-4">
                                    <div className="w-10 h-10 bg-gray-200 rounded-lg animate-pulse mr-3"></div>
                                    <div className="h-6 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                                </div>
                                <div className="space-y-3">
                                    {[...Array(3)].map((_, j) => (
                                        <div key={j} className="h-4 bg-gray-200 rounded animate-pulse"></div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-8">
            {/* Header Section */}
            <div className="text-center">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    📊 Dashboard
                </h1>
                <p className="mt-3 text-lg text-gray-600">Tổng quan hệ thống quản lý dòng tiền</p>
                <div className="mt-4 flex justify-center">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-3 rounded-full border border-blue-200">
                        <span className="text-sm font-medium text-blue-700">
                            🕐 Cập nhật lần cuối: {new Date().toLocaleString('vi-VN')}
                        </span>
                    </div>
                </div>
            </div>

            {/* Enhanced Stats Cards */}
            <StatsCards />

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Charts Section - Takes 2/3 width */}
                <div className="xl:col-span-2">
                    <DashboardCharts />
                </div>

                {/* Sidebar Section - Takes 1/3 width */}
                <div className="space-y-6">
                    {/* Quick Actions */}
                    <div className="card p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                <span className="text-xl">⚡</span>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900">Thao tác nhanh</h3>
                        </div>
                        <div className="space-y-3">
                            <Button
                                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                                onClick={() => navigate('/import')}
                            >
                                📤 Import sao kê mới
                            </Button>
                            <Button
                                variant="secondary"
                                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                                onClick={() => navigate('/transactions')}
                            >
                                💳 Xem giao dịch
                            </Button>
                            <Button
                                variant="secondary"
                                className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                                onClick={() => navigate('/reports')}
                            >
                                📈 Tạo báo cáo
                            </Button>
                            <Button
                                variant="secondary"
                                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                                onClick={() => navigate('/projects')}
                            >
                                🚀 Quản lý dự án
                            </Button>
                        </div>
                    </div>

                    {/* Financial Overview */}
                    <div className="card p-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                                <span className="text-xl">💰</span>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900">Tổng quan tài chính</h3>
                        </div>
                        <DashboardChart />
                    </div>

                    {/* System Status */}
                    <div className="card p-6 bg-gradient-to-br from-gray-50 to-slate-50 border border-gray-200">
                        <div className="flex items-center mb-4">
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                                <span className="text-xl">🔧</span>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900">Trạng thái hệ thống</h3>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">Database</span>
                                <div className="flex items-center">
                                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                                    <span className="text-sm font-medium text-green-600">Hoạt động</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">API Services</span>
                                <div className="flex items-center">
                                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                                    <span className="text-sm font-medium text-green-600">Hoạt động</span>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">File Storage</span>
                                <div className="flex items-center">
                                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                                    <span className="text-sm font-medium text-green-600">Hoạt động</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div className="card p-6 bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200">
                <div className="flex items-center mb-6">
                    <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
                        <span className="text-xl">📈</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Hoạt động gần đây</h3>
                </div>
                <div className="text-center text-gray-500 py-8">
                    <div className="animate-bounce">
                        <span className="text-6xl">📊</span>
                    </div>
                    <p className="mt-4 text-lg">Chưa có hoạt động nào</p>
                    <p className="text-sm text-gray-400 mt-2">Các hoạt động sẽ được hiển thị ở đây</p>
                </div>
            </div>
        </div>
    );
}
