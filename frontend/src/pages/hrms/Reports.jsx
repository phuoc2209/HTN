import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../../lib/api';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    Legend
} from 'recharts';

const Reports = () => {
    const [headcount, setHeadcount] = useState({ byStatus: [], byDepartment: [] });
    const [leave, setLeave] = useState({ summary: [], topUsers: [] });
    const [contracts, setContracts] = useState({ summary: [], expiringSoon: [] });
    const [payroll, setPayroll] = useState({});
    const [performance, setPerformance] = useState({ breakdown: [] });
    const [loading, setLoading] = useState(false);

    const loadReports = async () => {
        try {
            setLoading(true);
            const [headcountRes, leaveRes, contractsRes, payrollRes, performanceRes] = await Promise.all([
                api.get('/hrms/reports/headcount'),
                api.get('/hrms/reports/leave'),
                api.get('/hrms/reports/contracts'),
                api.get('/hrms/reports/payroll'),
                api.get('/hrms/reports/performance')
            ]);

            setHeadcount(headcountRes.data || {});
            setLeave(leaveRes.data || {});
            setContracts(contractsRes.data || {});
            setPayroll(payrollRes.data || {});
            setPerformance(performanceRes.data || {});
        } catch (error) {
            console.error('Failed to load HR reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async (reportType) => {
        try {
            const response = await api.get(`/hrms/reports/export${reportType}`, {
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${reportType}_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            alert('Đã tải xuống báo cáo!');
        } catch (error) {
            console.error('Error exporting report:', error);
            alert('Lỗi tải xuống báo cáo!');
        }
    };

    useEffect(() => {
        loadReports();
    }, []);

    const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

    const departmentChartData = useMemo(() =>
        (headcount.byDepartment || []).map(item => ({
            name: item.departmentName || 'N/A',
            value: item.count || 0
        }))
        , [headcount]);

    const statusChartData = useMemo(() =>
        (headcount.byStatus || []).map(item => ({
            name: item.status || 'N/A',
            value: item.count || 0
        }))
        , [headcount]);

    const totalEmployees = useMemo(() =>
        (headcount.byStatus || []).reduce((sum, item) => sum + (item.count || 0), 0)
        , [headcount]);

    const totalLeaveRequests = useMemo(() =>
        (leave.summary || []).reduce((sum, item) => sum + (item.count || 0), 0)
        , [leave]);

    const summaryCards = [
        { label: 'Tổng nhân viên', value: totalEmployees, icon: '👥', gradient: 'from-blue-50 to-blue-100', textColor: 'text-blue-900' },
        { label: 'Đơn nghỉ phép', value: totalLeaveRequests, icon: '📅', gradient: 'from-green-50 to-green-100', textColor: 'text-green-900' },
        { label: 'Hợp đồng sắp hết', value: (contracts.expiringSoon || []).length, icon: '⚠️', gradient: 'from-yellow-50 to-yellow-100', textColor: 'text-yellow-900' },
        { label: 'Tổng chi lương', value: `${((payroll.totalCost || 0) / 1_000_000).toFixed(1)}M`, icon: '💰', gradient: 'from-purple-50 to-purple-100', textColor: 'text-purple-900' }
    ];

    return (
        <div className="p-6 space-y-8">
            {/* Header */}
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
                    📊 Báo cáo nhân sự tổng hợp
                </h1>
                <p className="text-gray-500 text-lg">
                    Phân tích toàn diện về nhân sự, nghỉ phép, hợp đồng, lương và hiệu suất
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {summaryCards.map((card) => (
                    <div key={card.label} className={`card p-5 bg-gradient-to-br ${card.gradient} border border-white shadow-lg`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">{card.label}</p>
                                <p className={`text-2xl font-bold ${card.textColor}`}>{card.value}</p>
                            </div>
                            <span className="text-3xl">{card.icon}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Headcount by Department */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Phân bổ nhân sự theo phòng ban</h3>
                            <p className="text-sm text-gray-500">Biểu đồ tròn phân tích cơ cấu tổ chức</p>
                        </div>
                        <button
                            onClick={() => handleExport('Headcount')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded-lg transition"
                        >
                            📥 Xuất
                        </button>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={departmentChartData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {departmentChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Headcount by Status */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Trạng thái nhân viên</h3>
                            <p className="text-sm text-gray-500">Phân loại theo tình trạng làm việc</p>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={statusChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }}
                            />
                            <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="url(#statusGradient)" />
                            <defs>
                                <linearGradient id="statusGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9} />
                                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.3} />
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Leave and Contracts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Leave Summary */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">📅 Tổng hợp nghỉ phép</h3>
                        <button
                            onClick={() => handleExport('Leave')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded-lg transition"
                        >
                            📥 Xuất
                        </button>
                    </div>
                    <div className="space-y-3 mb-4">
                        {(leave.summary || []).map((item, idx) => (
                            <div key={`${item.status || 'summary'}-${idx}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <span className="capitalize text-gray-700 font-medium">{item.status}</span>
                                <div className="text-right">
                                    <div className="text-sm text-gray-500">{item.count} đơn</div>
                                    <div className="font-semibold text-gray-900">{item.days} ngày</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="border-t pt-4">
                        <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Top sử dụng phép</h4>
                        <div className="space-y-2">
                            {(leave.topUsers || []).map((user, idx) => (
                                <div key={`${user.userId || 'user'}-${idx}`} className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">{user.name}</span>
                                    <span className="font-semibold text-blue-600">{user.days} ngày</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Contracts */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">📄 Hợp đồng lao động</h3>
                        <button
                            onClick={() => handleExport('Contracts')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded-lg transition"
                        >
                            📥 Xuất
                        </button>
                    </div>
                    <div className="space-y-2 mb-4">
                        {(contracts.summary || []).map((item, idx) => (
                            <div key={`${item.contractType || 'contract'}-${item.status || 'status'}-${idx}`}
                                className="flex items-center justify-between p-2 hover:bg-gray-50 rounded transition">
                                <span className="capitalize text-sm text-gray-600">{item.contractType} ({item.status})</span>
                                <span className="font-semibold text-gray-900">{item.count}</span>
                            </div>
                        ))}
                    </div>
                    <div className="border-t pt-4">
                        <h4 className="text-sm font-semibold text-red-500 uppercase tracking-wide mb-3">⚠️ Sắp hết hạn</h4>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                            {(contracts.expiringSoon || []).map((contract, idx) => (
                                <div key={`${contract.id || 'expiring'}-${idx}`}
                                    className="flex items-center justify-between text-sm p-2 bg-red-50 rounded">
                                    <span className="text-gray-700">{contract.employee?.name}</span>
                                    <span className="text-red-600 font-semibold">{contract.end_date}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Payroll & Performance */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {/* Payroll */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">💰 Báo cáo lương</h3>
                        <button
                            onClick={() => handleExport('Payroll')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded-lg transition"
                        >
                            📥 Xuất
                        </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                            <div className="text-sm text-blue-700 mb-1">Tổng chi phí</div>
                            <div className="text-2xl font-bold text-blue-900">
                                {((payroll.totalCost || 0) / 1_000_000).toFixed(1)}M đ
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                            <div className="text-sm text-green-700 mb-1">Đã thanh toán</div>
                            <div className="text-2xl font-bold text-green-900">{payroll.paidCount || 0}</div>
                        </div>
                        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-lg border border-yellow-200">
                            <div className="text-sm text-yellow-700 mb-1">Chưa thanh toán</div>
                            <div className="text-2xl font-bold text-yellow-900">{payroll.unpaidCount || 0}</div>
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
                            <div className="text-sm text-purple-700 mb-1">Bản ghi</div>
                            <div className="text-2xl font-bold text-purple-900">{payroll.recordCount || 0}</div>
                        </div>
                    </div>
                </div>

                {/* Performance */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900">⭐ Đánh giá hiệu suất</h3>
                        <button
                            onClick={() => handleExport('Performance')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded-lg transition"
                        >
                            📥 Xuất
                        </button>
                    </div>
                    <div className="space-y-3 mb-4">
                        {(performance.breakdown || []).map((item, idx) => (
                            <div key={`${item.reviewType || 'review'}-${idx}`}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <span className="capitalize text-gray-700 font-medium">{item.reviewType}</span>
                                <div className="text-right">
                                    <div className="text-lg font-bold text-amber-600">{item.avgRating} ⭐</div>
                                    <div className="text-xs text-gray-500">{item.count} lượt đánh giá</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200 text-center">
                            <div className="text-sm text-orange-700 mb-1">Chờ duyệt</div>
                            <div className="text-2xl font-bold text-orange-900">{performance.pending || 0}</div>
                        </div>
                        <div className="bg-gradient-to-br from-teal-50 to-teal-100 p-4 rounded-lg border border-teal-200 text-center">
                            <div className="text-sm text-teal-700 mb-1">Đã duyệt</div>
                            <div className="text-2xl font-bold text-teal-900">{performance.approved || 0}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Refresh Button */}
            <div className="flex justify-center">
                <button
                    onClick={loadReports}
                    disabled={loading}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-medium transition shadow-lg disabled:opacity-50"
                >
                    {loading ? '🔄 Đang tải...' : '🔄 Làm mới tất cả báo cáo'}
                </button>
            </div>
        </div>
    );
};

export default Reports;
