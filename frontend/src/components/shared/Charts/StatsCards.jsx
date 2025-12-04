import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../../lib/api';

const StatsCards = () => {
    const [stats, setStats] = useState({
        totalIncome: 0,
        totalExpense: 0,
        totalProfit: 0,
        activeProjects: 0,
        totalTransactions: 0,
        pendingTransactions: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const dashboardRes = await apiFetch('/reports/dashboard');

            if (dashboardRes.success) {
                setStats({
                    totalIncome: dashboardRes.data.totalIncome || 0,
                    totalExpense: dashboardRes.data.totalExpense || 0,
                    totalProfit: dashboardRes.data.netProfit || 0,
                    activeProjects: dashboardRes.data.activeProjects,
                    totalTransactions: dashboardRes.data.totalTransactions,
                    pendingTransactions: dashboardRes.data.pendingTransactions
                });
            }
        } catch (e) {
            console.error('Error fetching stats:', e);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return Number(amount).toLocaleString('vi-VN');
    };

    const getProfitColor = (profit) => {
        return profit >= 0 ? 'text-green-600' : 'text-red-600';
    };

    const cards = [
        {
            title: 'Tổng Thu Nhập',
            value: formatCurrency(stats.totalIncome),
            icon: '💰',
            color: 'from-green-50 to-green-100',
            textColor: 'text-green-600',
            bgColor: 'bg-green-100'
        },
        {
            title: 'Tổng Chi Phí',
            value: formatCurrency(stats.totalExpense),
            icon: '💸',
            color: 'from-red-50 to-red-100',
            textColor: 'text-red-600',
            bgColor: 'bg-red-100'
        },
        {
            title: 'Lợi Nhuận',
            value: formatCurrency(stats.totalProfit),
            icon: '📊',
            color: 'from-blue-50 to-blue-100',
            textColor: getProfitColor(stats.totalProfit),
            bgColor: 'bg-blue-100'
        },
        {
            title: 'Dự Án Hoạt Động',
            value: stats.activeProjects,
            icon: '🚀',
            color: 'from-purple-50 to-purple-100',
            textColor: 'text-purple-600',
            bgColor: 'bg-purple-100'
        },
        {
            title: 'Tổng Giao Dịch',
            value: stats.totalTransactions,
            icon: '💳',
            color: 'from-indigo-50 to-indigo-100',
            textColor: 'text-indigo-600',
            bgColor: 'bg-indigo-100'
        },
        {
            title: 'Chờ Xử Lý',
            value: stats.pendingTransactions,
            icon: '⏳',
            color: 'from-yellow-50 to-yellow-100',
            textColor: 'text-yellow-600',
            bgColor: 'bg-yellow-100'
        }
    ];

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="card p-6">
                        <div className="animate-pulse">
                            <div className="h-8 w-8 bg-gray-200 rounded-full mb-4"></div>
                            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
            {cards.map((card, index) => (
                <div
                    key={index}
                    className={`card p-6 bg-gradient-to-br ${card.color} hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2 hover:scale-105 border border-white/20 backdrop-blur-sm`}
                    style={{
                        animationDelay: `${index * 150}ms`,
                        animation: 'fadeInUp 0.8s ease-out forwards'
                    }}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-600 mb-2 opacity-90">{card.title}</p>
                            <p className={`text-2xl font-bold ${card.textColor} mb-1`}>
                                {card.value}
                                {card.title.includes('Thu') || card.title.includes('Chi') || card.title.includes('Lợi') ? ' VNĐ' : ''}
                            </p>
                            {/* Trend indicator */}
                            <div className="flex items-center text-xs">
                                <span className={`${card.textColor} font-medium`}>
                                    {card.title.includes('Lợi') && stats.totalProfit >= 0 ? '↗️ Tăng trưởng' :
                                        card.title.includes('Lợi') && stats.totalProfit < 0 ? '↘️ Giảm' :
                                            card.title.includes('Thu') ? '💰 Thu nhập' :
                                                card.title.includes('Chi') ? '💸 Chi phí' :
                                                    card.title.includes('Dự Án') ? '🚀 Hoạt động' :
                                                        card.title.includes('Giao Dịch') ? '💳 Tổng số' :
                                                            '⏳ Chờ xử lý'}
                                </span>
                            </div>
                        </div>
                        <div className={`w-14 h-14 ${card.bgColor} rounded-xl flex items-center justify-center shadow-lg transform hover:rotate-12 transition-transform duration-300`}>
                            <span className="text-2xl animate-pulse">{card.icon}</span>
                        </div>
                    </div>

                    {/* Progress bar for visual appeal */}
                    <div className="mt-4">
                        <div className="w-full bg-white/20 rounded-full h-1.5">
                            <div
                                className={`h-1.5 rounded-full transition-all duration-1000 ease-out ${card.bgColor.replace('bg-', 'bg-').replace('-100', '-300')}`}
                                style={{
                                    width: `${Math.min(100, Math.max(10, (parseFloat(String(card.value).replace(/[^\d]/g, '')) / 1000000) * 10))}%`,
                                    animationDelay: `${index * 200 + 500}ms`
                                }}
                            ></div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default StatsCards;
