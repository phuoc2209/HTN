import React, { useState, useEffect } from 'react';
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';
import { apiFetch } from '../../../lib/api';
import AnimatedChart from './AnimatedChart';
import TimeRangeSelector from '../UI/TimeRangeSelector';

const COLORS = {
    primary: '#3B82F6',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    purple: '#8B5CF6'
};

export default function DashboardCharts() {
    const [cashFlowData, setCashFlowData] = useState([]);
    const [projectDistribution, setProjectDistribution] = useState([]);
    const [topProjects, setTopProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [timeRange, setTimeRange] = useState({
        from: '',
        to: '',
        range: 'current_month'
    });

    // Initialize with current month on component mount
    useEffect(() => {
        const now = new Date();
        const fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
        const toDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        console.log('🕐 DashboardCharts initializing with dates:', {
            from: fromDate.toISOString().split('T')[0],
            to: toDate.toISOString().split('T')[0]
        });

        setTimeRange({
            from: fromDate.toISOString().split('T')[0],
            to: toDate.toISOString().split('T')[0],
            range: 'current_month'
        });
    }, []);

    useEffect(() => {
        // Only fetch if we have time range data
        if (timeRange.from && timeRange.to) {
            fetchChartData();
        }
    }, [timeRange]);

    const fetchChartData = async () => {
        setLoading(true);
        setError('');

        try {
            // Build query parameters
            const cashFlowParams = new URLSearchParams();
            const projectPerfParams = new URLSearchParams();

            if (timeRange.from && timeRange.to) {
                cashFlowParams.append('from', timeRange.from);
                cashFlowParams.append('to', timeRange.to);
                projectPerfParams.append('from', timeRange.from);
                projectPerfParams.append('to', timeRange.to);
            }

            const [cashFlowRes, projectPerfRes] = await Promise.all([
                apiFetch(`/reports/cashflow?${cashFlowParams.toString()}`),
                apiFetch(`/reports/project-performance?${projectPerfParams.toString()}`)
            ]);

            if (cashFlowRes.success) {
                const monthlyData = Object.entries(cashFlowRes.data.monthlyData || {}).map(([month, data]) => ({
                    month: `T${month}`,
                    income: data.income || 0,
                    expense: data.expense || 0,
                    profit: (data.income || 0) - (data.expense || 0)
                }));
                setCashFlowData(monthlyData);
            }

            if (projectPerfRes.success) {
                const sortedProjects = [...projectPerfRes.data]
                    .sort((a, b) => b.profit - a.profit)
                    .slice(0, 5)
                    .map((project, index) => ({
                        name: project.project.name,
                        profit: project.profit,
                        fill: Object.values(COLORS)[index % Object.keys(COLORS).length]
                    }));
                setTopProjects(sortedProjects);

                const distribution = sortedProjects.map((project, index) => ({
                    name: project.name,
                    value: Math.abs(project.profit),
                    fill: Object.values(COLORS)[index % Object.keys(COLORS).length]
                }));
                setProjectDistribution(distribution);
            }

        } catch (e) {
            console.error('Error fetching chart data:', e);
            setError('Không thể tải dữ liệu biểu đồ');
        } finally {
            setLoading(false);
        }
    };

    const handleTimeRangeChange = (newTimeRange) => {
        setTimeRange(newTimeRange);
    };

    if (loading) {
        return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="card p-6">
                        <div className="animate-pulse">
                            <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                            <div className="h-64 bg-gray-200 rounded"></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="card p-6 text-center">
                <div className="text-red-500 mb-2">⚠️</div>
                <p className="text-gray-600">{error}</p>
                <button
                    onClick={fetchChartData}
                    className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                >
                    Thử lại
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="text-center">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">
                    📊 Biểu Đồ Tài Chính
                </h2>
                <p className="text-lg text-gray-600">Phân tích xu hướng và hiệu suất dự án</p>
                <div className="mt-4 flex justify-center">
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-2 rounded-full border border-indigo-200">
                        <span className="text-sm font-medium text-indigo-700">
                            📈 Dữ liệu thời gian thực
                        </span>
                    </div>
                </div>
            </div>

            {/* Enhanced Time Range Selector */}
            <div className="flex justify-center">
                <div className="bg-gradient-to-r from-white to-gray-50 p-6 rounded-xl shadow-lg border border-gray-200 backdrop-blur-sm">
                    <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2">
                            <span className="text-lg">🕐</span>
                            <span className="text-sm font-semibold text-gray-700">Khoảng thời gian:</span>
                        </div>
                        <TimeRangeSelector
                            onTimeRangeChange={handleTimeRangeChange}
                            initialValue={timeRange.range}
                        />
                        {timeRange.from && timeRange.to && (
                            <div className="text-xs text-indigo-600 bg-indigo-100 px-3 py-2 rounded-full font-medium">
                                📅 {new Date(timeRange.from).toLocaleDateString('vi-VN')} - {new Date(timeRange.to).toLocaleDateString('vi-VN')}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <AnimatedChart delay={100} animationType="fadeInLeft">
                    <div className="card p-6 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                                <span className="text-xl">💰</span>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900">Dòng Tiền Theo Tháng</h3>
                        </div>

                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={cashFlowData}>
                                <defs>
                                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.8} />
                                        <stop offset="95%" stopColor={COLORS.success} stopOpacity={0.1} />
                                    </linearGradient>
                                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={COLORS.danger} stopOpacity={0.8} />
                                        <stop offset="95%" stopColor={COLORS.danger} stopOpacity={0.1} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
                                <XAxis
                                    dataKey="month"
                                    stroke="#6b7280"
                                    fontSize={12}
                                    tick={{ fill: '#6b7280' }}
                                />
                                <YAxis
                                    tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                                    stroke="#6b7280"
                                    fontSize={12}
                                    tick={{ fill: '#6b7280' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'white',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '12px',
                                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                                        fontSize: '14px'
                                    }}
                                    labelStyle={{ color: '#374151', fontWeight: '600' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="income"
                                    stackId="1"
                                    stroke={COLORS.success}
                                    fill="url(#incomeGradient)"
                                    strokeWidth={3}
                                    animationBegin={0}
                                    animationDuration={2000}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="expense"
                                    stackId="2"
                                    stroke={COLORS.danger}
                                    fill="url(#expenseGradient)"
                                    strokeWidth={3}
                                    animationBegin={500}
                                    animationDuration={2000}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </AnimatedChart>

                <AnimatedChart delay={200} animationType="fadeInRight">
                    <div className="card p-6 bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                                <span className="text-xl">🎯</span>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900">Phân Bố Dự Án</h3>
                        </div>

                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={projectDistribution}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={90}
                                    innerRadius={30}
                                    fill="#8884d8"
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    animationBegin={0}
                                    animationDuration={2000}
                                    paddingAngle={2}
                                >
                                    {projectDistribution.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={entry.fill}
                                            stroke="#fff"
                                            strokeWidth={2}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'white',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '12px',
                                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                                        fontSize: '14px'
                                    }}
                                    labelStyle={{ color: '#374151', fontWeight: '600' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </AnimatedChart>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <AnimatedChart delay={300} animationType="zoomIn">
                    <div className="card p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                <span className="text-xl">🏆</span>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900">Top 5 Dự Án</h3>
                        </div>

                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={topProjects}>
                                <defs>
                                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.8} />
                                        <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0.3} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
                                <XAxis
                                    dataKey="name"
                                    angle={-45}
                                    textAnchor="end"
                                    height={80}
                                    stroke="#6b7280"
                                    fontSize={12}
                                    tick={{ fill: '#6b7280' }}
                                />
                                <YAxis
                                    tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                                    stroke="#6b7280"
                                    fontSize={12}
                                    tick={{ fill: '#6b7280' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'white',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '12px',
                                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                                        fontSize: '14px'
                                    }}
                                    labelStyle={{ color: '#374151', fontWeight: '600' }}
                                />
                                <Bar
                                    dataKey="profit"
                                    fill="url(#barGradient)"
                                    radius={[6, 6, 0, 0]}
                                    animationBegin={0}
                                    animationDuration={2000}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </AnimatedChart>

                <AnimatedChart delay={400} animationType="fadeInUp">
                    <div className="card p-6 bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200 hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1">
                        <div className="flex items-center mb-6">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
                                <span className="text-xl">📈</span>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900">Xu Hướng Lợi Nhuận</h3>
                        </div>

                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={cashFlowData}>
                                <defs>
                                    <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={COLORS.warning} stopOpacity={0.8} />
                                        <stop offset="95%" stopColor={COLORS.warning} stopOpacity={0.1} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.3} />
                                <XAxis
                                    dataKey="month"
                                    stroke="#6b7280"
                                    fontSize={12}
                                    tick={{ fill: '#6b7280' }}
                                />
                                <YAxis
                                    tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                                    stroke="#6b7280"
                                    fontSize={12}
                                    tick={{ fill: '#6b7280' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'white',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '12px',
                                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                                        fontSize: '14px'
                                    }}
                                    labelStyle={{ color: '#374151', fontWeight: '600' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="profit"
                                    stroke={COLORS.warning}
                                    strokeWidth={4}
                                    dot={{
                                        fill: COLORS.warning,
                                        strokeWidth: 3,
                                        r: 6,
                                        stroke: '#fff'
                                    }}
                                    activeDot={{
                                        r: 10,
                                        stroke: COLORS.warning,
                                        strokeWidth: 3,
                                        fill: '#fff'
                                    }}
                                    animationBegin={0}
                                    animationDuration={2000}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </AnimatedChart>
            </div>
        </div>
    );
}