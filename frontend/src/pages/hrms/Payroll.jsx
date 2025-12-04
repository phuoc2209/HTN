import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import Button from '../../components/shared/UI/Button';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Payroll = () => {
    const [payrollData, setPayrollData] = useState({ totalEmployees: 0, calculatedCount: 0, pendingCount: 0, totalCost: 0, records: [] });
    const [loading, setLoading] = useState(false);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [showBreakdown, setShowBreakdown] = useState(false);

    useEffect(() => {
        fetchPayrollData();
    }, [month, year]);

    const fetchPayrollData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/hrms/payroll/summary', { params: { month, year } });
            setPayrollData(response.data || { totalEmployees: 0, calculatedCount: 0, pendingCount: 0, totalCost: 0, records: [] });
        } catch (error) {
            console.error('Error fetching payroll:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCalculate = async () => {
        try {
            setLoading(true);
            await api.post('/hrms/payroll/calculate', { month, year });
            alert('Tính lương thành công!');
            fetchPayrollData();
        } catch (error) {
            console.error('Error calculating payroll:', error);
            alert('Lỗi tính lương!');
        } finally {
            setLoading(false);
        }
    };

    const handleLock = async () => {
        if (!confirm(`Bạn có chắc muốn chốt lương tháng ${month}/${year}? Sau khi chốt sẽ không thể sửa!`)) return;

        try {
            await api.post('/hrms/payroll/lock', { month, year });
            alert('Chốt lương thành công!');
            fetchPayrollData();
        } catch (error) {
            console.error('Error locking payroll:', error);
            alert('Lỗi chốt lương!');
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.get('/hrms/payroll/export', {
                params: { month, year },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `payroll_${month}_${year}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Error exporting payroll:', error);
            alert('Lỗi xuất file!');
        }
    };

    const viewBreakdown = (record) => {
        setSelectedRecord(record);
        setShowBreakdown(true);
    };

    const records = payrollData.records || [];
    const hasData = records.length > 0;

    const chartData = records.slice(0, 10).map(r => ({
        name: r.user?.name || r.employee?.name || `NV #${r.userId}`,
        total: parseFloat(r.totalPay) || 0,
        base: parseFloat(r.baseSalary) || 0,
        overtime: parseFloat(r.overtimeAmount) || 0
    }));

    const statusData = [
        { name: 'Đã tính', value: payrollData.calculatedCount || 0, color: '#10b981' },
        { name: 'Chưa tính', value: payrollData.pendingCount || 0, color: '#f59e0b' }
    ];

    const summaryCards = [
        { label: 'Tổng nhân viên', value: payrollData.totalEmployees, icon: '👥', color: 'from-blue-500 to-blue-600' },
        { label: 'Đã tính lương', value: payrollData.calculatedCount, icon: '✅', color: 'from-green-500 to-green-600' },
        { label: 'Chờ tính', value: payrollData.pendingCount, icon: '⏳', color: 'from-yellow-500 to-yellow-600' },
        { label: 'Tổng chi phí', value: `${(payrollData.totalCost || 0).toLocaleString('vi-VN')} đ`, icon: '💰', color: 'from-purple-500 to-purple-600' }
    ];

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">
                        💰 Quản lý lương
                    </h1>
                    <p className="text-gray-500 mt-1">Tính lương, chốt sổ và xuất báo cáo</p>
                </div>
                <div className="flex items-center gap-3">
                    <select value={month} onChange={(e) => setMonth(parseInt(e.target.value))} className="px-4 py-2 border rounded-lg">
                        {Array.from({ length: 12 }, (_, i) => (
                            <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>
                        ))}
                    </select>
                    <select value={year} onChange={(e) => setYear(parseInt(e.target.value))} className="px-4 py-2 border rounded-lg">
                        {Array.from({ length: 5 }, (_, i) => (
                            <option key={2023 + i} value={2023 + i}>{2023 + i}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {summaryCards.map((card, idx) => (
                    <div key={idx} className={`card p-6 bg-gradient-to-br ${card.color} text-white`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm opacity-90">{card.label}</p>
                                <p className="text-2xl font-bold mt-1">{card.value}</p>
                            </div>
                            <span className="text-4xl opacity-80">{card.icon}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card p-6">
                <h3 className="text-lg font-semibold mb-4">Thao tác nhanh</h3>
                <div className="flex gap-3">
                    <Button onClick={handleCalculate} disabled={loading} className="bg-gradient-to-r from-emerald-500 to-cyan-500 text-white">
                        🧮 Tính lương tháng {month}/{year}
                    </Button>
                    <Button onClick={handleLock} disabled={loading || payrollData.calculatedCount === 0} className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                        🔒 Chốt lương
                    </Button>
                    <Button onClick={handleExport} disabled={loading || payrollData.calculatedCount === 0} className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white">
                        📥 Xuất Excel
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="card p-6 lg:col-span-2">
                    <h3 className="text-lg font-semibold mb-4">Top 10 nhân viên</h3>
                    {!hasData ? (
                        <div className="flex flex-col items-center justify-center h-[300px] text-gray-400">
                            <span className="text-5xl mb-3">📊</span>
                            <p>Chưa có dữ liệu lương</p>
                            <p className="text-sm">Hãy tính lương để xem biểu đồ</p>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                                <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                                <Tooltip formatter={(v) => `${v.toLocaleString('vi-VN')} đ`} />
                                <Bar dataKey="base" stackId="a" fill="#10b981" name="Lương cơ bản" />
                                <Bar dataKey="overtime" stackId="a" fill="#f59e0b" name="Tăng ca" />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className="card p-6">
                    <h3 className="text-lg font-semibold mb-4">Trạng thái</h3>
                    {!hasData ? (
                        <div className="flex flex-col items-center justify-center h-[300px] text-gray-400">
                            <span className="text-5xl mb-3">📈</span>
                            <p>Chưa có dữ liệu</p>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={statusData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} fill="#8884d8" dataKey="value">
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            <div className="card p-6">
                <h3 className="text-lg font-semibold mb-4">Chi tiết bảng lương</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Nhân viên</th>
                                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Lương CB</th>
                                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Tăng ca</th>
                                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Tổng nhận</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Trạng thái</th>
                                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Chi tiết</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {!hasData ? (
                                <tr>
                                    <td colSpan="6" className="px-4 py-12 text-center">
                                        <div className="flex flex-col items-center text-gray-400">
                                            <span className="text-5xl mb-3">💰</span>
                                            <p className="text-lg font-medium">Chưa có bảng lương</p>
                                            <p className="text-sm mt-1">Click "Tính lương" để bắt đầu</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                records.map((record) => (
                                    <tr key={record.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                            {record.user?.name || `NV #${record.userId}`}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right text-gray-600">
                                            {(record.baseSalary || 0).toLocaleString('vi-VN')} đ
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right text-gray-600">
                                            {(record.overtimeAmount || 0).toLocaleString('vi-VN')} đ
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right font-semibold text-emerald-600">
                                            {(record.totalPay || 0).toLocaleString('vi-VN')} đ
                                        </td>
                                        <td className="px-4 py-3 text-sm">
                                            <span className={`px-2 py-1 rounded-full text-xs ${record.status === 'locked' ? 'bg-red-100 text-red-800' :
                                                record.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                    record.status === 'calculated' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-gray-100 text-gray-800'
                                                }`}>
                                                {record.status === 'locked' ? '🔒 Đã chốt' :
                                                    record.status === 'approved' ? '✅ Đã duyệt' :
                                                        record.status === 'calculated' ? '🧮 Đã tính' : 'Nháp'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <button onClick={() => viewBreakdown(record)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                                                Xem chi tiết
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showBreakdown && selectedRecord && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setShowBreakdown(false)}>
                    <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold">Chi tiết lương - {selectedRecord.user?.name || selectedRecord.employee?.name}</h3>
                            <button onClick={() => setShowBreakdown(false)} className="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
                        </div>

                        <div className="space-y-4">
                            {/* Income Breakdown */}
                            <div className="bg-green-50 p-4 rounded-lg">
                                <h4 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                                    <span>💰</span> Thu nhập
                                </h4>
                                {selectedRecord.incomeBreakdown && typeof selectedRecord.incomeBreakdown === 'object' ? (
                                    <div className="space-y-2">
                                        {Object.entries(selectedRecord.incomeBreakdown).map(([code, amount]) => (
                                            <div key={code} className="flex justify-between items-center">
                                                <span className="text-gray-700">
                                                    {code === 'BASIC_SALARY' ? 'Lương cơ bản' :
                                                        code === 'OVERTIME_PAY' ? 'Lương làm thêm' :
                                                            code === 'REWARD_BONUS' ? '🎁 Thưởng/Khen thưởng' :
                                                                code === 'LUNCH_ALLOWANCE' ? 'Phụ cấp ăn trưa' :
                                                                    code === 'TRANSPORT_ALLOWANCE' ? 'Phụ cấp đi lại' :
                                                                        code === 'HOUSING_ALLOWANCE' ? 'Phụ cấp nhà ở' :
                                                                            code}
                                                </span>
                                                <span className="font-semibold text-green-700">
                                                    +{parseFloat(amount || 0).toLocaleString()} đ
                                                </span>
                                            </div>
                                        ))}
                                        <div className="border-t border-green-200 pt-2 mt-2">
                                            <div className="flex justify-between font-bold text-green-800">
                                                <span>Tổng thu nhập</span>
                                                <span>+{Object.values(selectedRecord.incomeBreakdown).reduce((sum, val) => sum + parseFloat(val || 0), 0).toLocaleString()} đ</span>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-gray-500 text-sm">Không có dữ liệu chi tiết</p>
                                )}
                            </div>

                            {/* Deduction Breakdown */}
                            <div className="bg-red-50 p-4 rounded-lg">
                                <h4 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
                                    <span>📉</span> Khấu trừ
                                </h4>
                                {selectedRecord.deductionBreakdown && typeof selectedRecord.deductionBreakdown === 'object' ? (
                                    <div className="space-y-2">
                                        {Object.entries(selectedRecord.deductionBreakdown).map(([code, amount]) => (
                                            <div key={code} className="flex justify-between items-center">
                                                <span className="text-gray-700">
                                                    {code === 'SOCIAL_INSURANCE' ? 'BHXH (8%)' :
                                                        code === 'HEALTH_INSURANCE' ? 'BHYT (1.5%)' :
                                                            code === 'UNEMPLOYMENT_INSURANCE' ? 'BHTN (1%)' :
                                                                code === 'INCOME_TAX' ? 'Thuế TNCN' :
                                                                    code === 'DISCIPLINE_PENALTY' ? '⚠️ Phạt kỷ luật' :
                                                                        code}
                                                </span>
                                                <span className="font-semibold text-red-700">
                                                    -{parseFloat(amount || 0).toLocaleString()} đ
                                                </span>
                                            </div>
                                        ))}
                                        <div className="border-t border-red-200 pt-2 mt-2">
                                            <div className="flex justify-between font-bold text-red-800">
                                                <span>Tổng khấu trừ</span>
                                                <span>-{Object.values(selectedRecord.deductionBreakdown).reduce((sum, val) => sum + parseFloat(val || 0), 0).toLocaleString()} đ</span>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-gray-500 text-sm">Không có dữ liệu chi tiết</p>
                                )}
                            </div>

                            {/* Net Pay */}
                            <div className="bg-blue-50 p-4 rounded-lg border-2 border-blue-300">
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-bold text-blue-900">💵 Thực nhận</span>
                                    <span className="text-2xl font-bold text-blue-700">
                                        {parseFloat(selectedRecord.totalPay || 0).toLocaleString()} đ
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Payroll;
