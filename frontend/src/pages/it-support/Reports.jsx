import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';

const Reports = () => {
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(false);
    const [dateRange, setDateRange] = useState({
        start_date: '',
        end_date: ''
    });

    useEffect(() => {
        fetchStatistics();
    }, []);

    const fetchStatistics = async () => {
        try {
            setLoading(true);
            const params = {};
            if (dateRange.start_date) params.start_date = dateRange.start_date;
            if (dateRange.end_date) params.end_date = dateRange.end_date;

            const response = await api.get('/it-support/reports/statistics', { params });
            setStatistics(response.data);
        } catch (error) {
            console.error('Error fetching statistics:', error);
            alert('Không thể tải thống kê');
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async (type) => {
        try {
            const endpoints = {
                'ticket-log': '/it-support/reports/export-ticket-log',
                'qa': '/it-support/reports/export-qa',
                'master-data': '/it-support/reports/export-master-data',
                'all': '/it-support/reports/export-all'
            };

            const response = await api.get(endpoints[type], {
                responseType: 'blob',
                params: dateRange
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${type}_${Date.now()}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Error exporting:', error);
            alert('Không thể xuất báo cáo');
        }
    };

    const handleDateChange = (key, value) => {
        setDateRange(prev => ({ ...prev, [key]: value }));
    };

    const applyFilter = () => {
        fetchStatistics();
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                    <span>📊</span>
                    Báo cáo & Thống kê
                </h1>
                <p className="text-gray-600 mt-1">Xem tổng quan và xuất báo cáo IT Support</p>
            </div>

            {/* Date Range Filter */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                <div className="flex flex-wrap items-end gap-4">
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Từ ngày
                        </label>
                        <input
                            type="date"
                            value={dateRange.start_date}
                            onChange={(e) => handleDateChange('start_date', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Đến ngày
                        </label>
                        <input
                            type="date"
                            value={dateRange.end_date}
                            onChange={(e) => handleDateChange('end_date', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <button
                        onClick={applyFilter}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                        Áp dụng
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            ) : statistics ? (
                <>
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-blue-100 text-sm font-medium">Tổng Tickets</p>
                                    <p className="text-3xl font-bold mt-2">{statistics.totalTickets}</p>
                                </div>
                                <div className="text-4xl opacity-80">🎫</div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-orange-100 text-sm font-medium">Đang Mở</p>
                                    <p className="text-3xl font-bold mt-2">{statistics.openTickets}</p>
                                </div>
                                <div className="text-4xl opacity-80">📂</div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-green-100 text-sm font-medium">Giải Quyết Hôm Nay</p>
                                    <p className="text-3xl font-bold mt-2">{statistics.resolvedToday}</p>
                                </div>
                                <div className="text-4xl opacity-80">✅</div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-purple-100 text-sm font-medium">SLA Compliance</p>
                                    <p className="text-3xl font-bold mt-2">{statistics.slaCompliance}%</p>
                                </div>
                                <div className="text-4xl opacity-80">⏱️</div>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg shadow-lg p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-indigo-100 text-sm font-medium">Thời Gian TB</p>
                                    <p className="text-3xl font-bold mt-2">{statistics.avgResolutionTime}h</p>
                                </div>
                                <div className="text-4xl opacity-80">⏳</div>
                            </div>
                        </div>
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                        {/* By Status */}
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Theo Trạng Thái</h3>
                            <div className="space-y-3">
                                {statistics.byStatus?.map(item => (
                                    <div key={item.status}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="font-medium text-gray-700 capitalize">{item.status}</span>
                                            <span className="text-gray-600">{item.count}</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="h-2 rounded-full transition-all"
                                                style={{
                                                    width: `${(item.count / statistics.totalTickets * 100)}%`,
                                                    backgroundColor: getStatusColor(item.status)
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* By Category */}
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Theo Danh Mục</h3>
                            <div className="space-y-3">
                                {statistics.byCategory?.slice(0, 5).map((item, index) => (
                                    <div key={index}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="font-medium text-gray-700">{item['category.name'] || 'N/A'}</span>
                                            <span className="text-gray-600">{item.count}</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="h-2 rounded-full transition-all"
                                                style={{
                                                    width: `${(item.count / statistics.totalTickets * 100)}%`,
                                                    backgroundColor: getCategoryColor(index)
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Trend Chart */}
                    {statistics.trend && statistics.trend.length > 0 && (
                        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Xu Hướng 30 Ngày Qua</h3>
                            <div className="flex items-end justify-between h-64 gap-1">
                                {statistics.trend.map((item, index) => {
                                    const maxCount = Math.max(...statistics.trend.map(t => t.count));
                                    const height = (item.count / maxCount * 100);
                                    return (
                                        <div key={index} className="flex-1 flex flex-col items-center">
                                            <div
                                                className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t hover:from-blue-600 hover:to-blue-500 transition-all cursor-pointer"
                                                style={{ height: `${height}%` }}
                                                title={`${item.date}: ${item.count} tickets`}
                                            />
                                            {index % 5 === 0 && (
                                                <span className="text-xs text-gray-500 mt-2">
                                                    {new Date(item.date).getDate()}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Export Buttons */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <span>📥</span>
                            Xuất Báo Cáo Excel
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <button
                                onClick={() => handleExport('ticket-log')}
                                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
                            >
                                <span>📋</span>
                                Ticket Log
                            </button>
                            <button
                                onClick={() => handleExport('qa')}
                                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium flex items-center justify-center gap-2"
                            >
                                <span>💬</span>
                                Q&A
                            </button>
                            <button
                                onClick={() => handleExport('master-data')}
                                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center justify-center gap-2"
                            >
                                <span>📊</span>
                                Master Data
                            </button>
                            <button
                                onClick={() => handleExport('all')}
                                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors font-medium flex items-center justify-center gap-2"
                            >
                                <span>📦</span>
                                Tất Cả (3 Sheets)
                            </button>
                        </div>
                    </div>
                </>
            ) : null}
        </div>
    );
};

// Helper functions for colors
const getStatusColor = (status) => {
    const colors = {
        new: '#2196F3',
        assigned: '#FF9800',
        in_progress: '#4CAF50',
        resolved: '#9C27B0',
        closed: '#607D8B',
        reopened: '#F44336'
    };
    return colors[status] || '#999';
};

const getCategoryColor = (index) => {
    const colors = ['#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#00BCD4'];
    return colors[index % colors.length];
};

export default Reports;
