import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';

export default function DashboardChart() {
    const [totals, setTotals] = useState({ totalIncome: 0, totalExpense: 0, netProfit: 0 });
    useEffect(() => {
        apiFetch('/reports/dashboard').then(r => {
            if (r.success) setTotals(r.data);
        });
    }, []);
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card title="Tổng Thu" value={totals.totalIncome} color="green" />
            <Card title="Tổng Chi" value={totals.totalExpense} color="red" />
            <Card title="Lợi nhuận" value={totals.netProfit} color={totals.netProfit >= 0 ? "blue" : "red"} />
        </div>
    );
}

function Card({ title, value, color }) {
    const colorClasses = {
        green: 'text-green-600 bg-green-50',
        red: 'text-red-600 bg-red-50',
        blue: 'text-blue-600 bg-blue-50',
    };

    return (
        <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
            <div className={`text-xs font-medium uppercase tracking-wide mb-1 ${colorClasses[color]?.split(' ')[0] || 'text-gray-600'}`}>
                {title}
            </div>
            <div className="text-2xl font-bold text-gray-900">
                {Number(value || 0).toLocaleString('vi-VN')} VNĐ
            </div>
        </div>
    );
}


