import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import Button from '../../components/shared/UI/Button';
import DataTable from '../../components/shared/DataTable';

export default function ReportsPage() {
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [pnlData, setPnlData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [error, setError] = useState('');
    const [showTransactions, setShowTransactions] = useState(false);
    const [transactions, setTransactions] = useState([]);

    // Monthly report states
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [monthlyProjects, setMonthlyProjects] = useState([]);
    const [monthlyProjectsLoading, setMonthlyProjectsLoading] = useState(false);
    const [monthlyReportLoading, setMonthlyReportLoading] = useState(false);


    useEffect(() => {
        loadProjects();
        // Set default date range to current month
        const now = new Date();
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        setFromDate(firstDay.toISOString().split('T')[0]);
        setToDate(lastDay.toISOString().split('T')[0]);
        // Load monthly projects for current month
        loadMonthlyProjects(now.getFullYear(), now.getMonth() + 1);
    }, []);

    const loadProjects = async () => {
        try {
            setProjectsLoading(true);
            const res = await apiFetch('/projects');
            if (res.success) {
                setProjects(res.data);
            }
        } catch (e) {
            console.error('Lỗi tải dự án:', e);
        } finally {
            setProjectsLoading(false);
        }
    };

    const loadPnL = async () => {
        if (!selectedProject) return;
        console.log('🚀 Loading PnL for project:', selectedProject, 'from:', fromDate, 'to:', toDate);
        setLoading(true);
        try {
            // Load both PnL and transactions
            const [pnlRes, transRes] = await Promise.all([
                apiFetch(`/reports/project-pnl?project_id=${selectedProject}&from=${fromDate}&to=${toDate}`),
                apiFetch(`/transactions?project_id=${selectedProject}&from=${fromDate}&to=${toDate}&limit=1000`)
            ]);

            console.log('🚀 PnL API response:', pnlRes);
            console.log('🚀 Transactions API response:', transRes);

            if (pnlRes.success) {
                setPnlData(pnlRes.data);
                setError('');
                console.log('🚀 PnL data set:', pnlRes.data);
            } else {
                console.error('🚀 PnL API failed:', pnlRes);
                setError('Không thể tải dữ liệu P&L');
            }

            if (transRes.success) {
                setTransactions(transRes.data);
                setShowTransactions(true);
                console.log('🚀 Transactions data set:', transRes.data);
            }
        } catch (e) {
            console.error('🚀 API error:', e);
            setError('Lỗi kết nối khi tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const handleProjectChange = (e) => {
        setSelectedProject(e.target.value);
        setPnlData(null);
        setShowTransactions(false);
        setError('');
    };

    const exportToPDF = () => {
        // Add print class to the modal content
        const printContent = document.querySelector('.print-content');
        if (printContent) {
            printContent.classList.add('print-content');
        }
        window.print();
    };

    const exportToExcel = async () => {
        if (!selectedProject || !pnlData) {
            alert('Vui lòng tải báo cáo trước khi xuất Excel');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const url = `/api/reports/project-pnl?project_id=${selectedProject}&from=${fromDate}&to=${toDate}&export=excel`;
            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const blob = await response.blob();
                const downloadUrl = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = downloadUrl;
                link.download = `bao-cao-du-an-${selectedProject}-${new Date().toISOString().split('T')[0]}.xlsx`;
                link.click();
                window.URL.revokeObjectURL(downloadUrl);
                alert('✅ Xuất file Excel thành công!');
            } else {
                alert('❌ Lỗi xuất file Excel');
            }
        } catch (e) {
            console.error('Excel export error:', e);
            alert('❌ Lỗi xuất file Excel: ' + e.message);
        }
    };

    const exportMonthlyReport = async () => {
        setMonthlyReportLoading(true);
        try {
            const token = localStorage.getItem('token');
            const url = `/api/reports/monthly-report?year=${selectedYear}&month=${selectedMonth}&export=excel`;
            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const blob = await response.blob();
                const downloadUrl = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = downloadUrl;
                link.download = `bao-cao-thang-${selectedMonth}-${selectedYear}.xlsx`;
                link.click();
                window.URL.revokeObjectURL(downloadUrl);
                alert('✅ Xuất báo cáo theo tháng thành công!');
            } else {
                const errorData = await response.json();
                alert('❌ Lỗi: ' + (errorData.message || 'Không thể xuất báo cáo'));
            }
        } catch (e) {
            console.error('Monthly report export error:', e);
            alert('❌ Lỗi xuất báo cáo theo tháng: ' + e.message);
        } finally {
            setMonthlyReportLoading(false);
        }
    };

    const loadMonthlyProjects = async (year, month) => {
        setMonthlyProjectsLoading(true);
        try {
            const res = await apiFetch(`/reports/monthly-report?year=${year}&month=${month}`);
            if (res.success) {
                setMonthlyProjects(res.data.projects || []);
            } else {
                setMonthlyProjects([]);
            }
        } catch (e) {
            console.error('Error loading monthly projects:', e);
            setMonthlyProjects([]);
        } finally {
            setMonthlyProjectsLoading(false);
        }
    };

    const handleMonthYearChange = (year, month) => {
        setSelectedYear(year);
        setSelectedMonth(month);
        loadMonthlyProjects(year, month);
    };


    return (
        <div className="p-6 space-y-8">
            {/* Enhanced Header Section */}
            <div className="text-center">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    📈 Báo cáo
                </h1>
                <p className="mt-3 text-lg text-gray-600">Xem báo cáo tài chính dự án</p>
                <div className="mt-4 flex justify-center">
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-3 rounded-full border border-purple-200">
                        <span className="text-sm font-medium text-purple-700">
                            📊 Phân tích tài chính chi tiết
                        </span>
                    </div>
                </div>
            </div>

            {/* Enhanced Filter Section */}
            <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl shadow-lg">
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <span className="text-2xl">🎯</span>
                        <h3 className="text-lg font-semibold text-gray-900">Bộ lọc báo cáo</h3>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Dự án *
                            </label>
                            <select
                                value={selectedProject}
                                onChange={handleProjectChange}
                                className="input-field"
                                disabled={projectsLoading}
                            >
                                <option value="">Chọn dự án</option>
                                {projects.map(project => (
                                    <option key={project.id} value={project.id}>
                                        {project.code} - {project.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Từ ngày
                            </label>
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Đến ngày
                            </label>
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="input-field"
                            />
                        </div>
                        <div className="flex items-end space-x-2">
                            <Button
                                onClick={loadPnL}
                                disabled={!selectedProject || loading}
                                className="flex-1"
                            >
                                {loading ? 'Đang tải...' : 'Tải báo cáo'}
                            </Button>
                            {pnlData && (
                                <>
                                    <Button
                                        onClick={exportToPDF}
                                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
                                    >
                                        📄 Xuất PDF
                                    </Button>
                                    <Button
                                        onClick={exportToExcel}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                                    >
                                        📊 Xuất Excel
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Monthly Report Section */}
            <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl shadow-lg">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <span className="text-2xl">📅</span>
                        <h3 className="text-lg font-semibold text-gray-900">Báo cáo theo tháng</h3>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">Xuất báo cáo tổng hợp tất cả dự án trong một tháng</p>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Năm *
                            </label>
                            <select
                                value={selectedYear}
                                onChange={(e) => handleMonthYearChange(parseInt(e.target.value), selectedMonth)}
                                className="input-field"
                            >
                                {[...Array(5)].map((_, i) => {
                                    const year = new Date().getFullYear() - i;
                                    return <option key={year} value={year}>{year}</option>;
                                })}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tháng *
                            </label>
                            <select
                                value={selectedMonth}
                                onChange={(e) => handleMonthYearChange(selectedYear, parseInt(e.target.value))}
                                className="input-field"
                            >
                                {[...Array(12)].map((_, i) => {
                                    const month = i + 1;
                                    return (
                                        <option key={month} value={month}>
                                            Tháng {month}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                        <div className="md:col-span-2 flex items-end">
                            <Button
                                onClick={exportMonthlyReport}
                                disabled={monthlyReportLoading}
                                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                            >
                                {monthlyReportLoading ? (
                                    <>
                                        <span className="animate-spin inline-block mr-2">⏳</span>
                                        Đang xuất...
                                    </>
                                ) : (
                                    <>
                                        📊 Xuất báo cáo tháng {selectedMonth}/{selectedYear}
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                    {/* Projects Preview */}
                    {monthlyProjectsLoading ? (
                        <div className="mt-4 bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                            <p className="text-sm text-gray-600">Đang tải danh sách dự án...</p>
                        </div>
                    ) : monthlyProjects.length > 0 ? (
                        <div className="mt-4 bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
                            <div className="flex items-start space-x-3 mb-3">
                                <span className="text-green-600 text-xl">📊</span>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-green-900">
                                        Tìm thấy {monthlyProjects.length} dự án trong tháng {selectedMonth}/{selectedYear}
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                {monthlyProjects.map((projectData, index) => (
                                    <div key={index} className="bg-white border border-green-200 rounded-lg p-3 shadow-sm">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <p className="font-semibold text-gray-900 text-sm">
                                                    {projectData.project.code || 'N/A'}
                                                </p>
                                                <p className="text-xs text-gray-600 mt-1 line-clamp-1" title={projectData.project.name}>
                                                    {projectData.project.name}
                                                </p>
                                                {projectData.project.start_date && (
                                                    <p className="text-xs text-blue-600 mt-1">
                                                        📅 {projectData.project.start_date} → {projectData.project.end_date || 'Đang mở'}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="ml-2 bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                                                {projectData.transactionCount} GD
                                            </div>
                                        </div>
                                        <div className="mt-2 pt-2 border-t border-gray-200 grid grid-cols-3 gap-2 text-xs">
                                            <div>
                                                <p className="text-gray-500">Thu</p>
                                                <p className="font-medium text-green-600">
                                                    {(projectData.income / 1000000).toFixed(1)}M
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Chi</p>
                                                <p className="font-medium text-red-600">
                                                    {(projectData.expense / 1000000).toFixed(1)}M
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Lãi/Lỗ</p>
                                                <p className={`font-medium ${projectData.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {(projectData.profit / 1000000).toFixed(1)}M
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <div className="flex items-start space-x-3">
                                <span className="text-yellow-600 text-xl">⚠️</span>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-yellow-900">Không có dự án</p>
                                    <p className="text-sm text-yellow-700 mt-1">
                                        Không tìm thấy dự án nào có giao dịch trong tháng {selectedMonth}/{selectedYear}.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="card p-4 mb-6 bg-red-50 border border-red-200">
                    <p className="text-red-600">{error}</p>
                </div>
            )}

            {/* Enhanced Beautiful Report */}
            {pnlData && (
                <div className="print-content bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                    {/* Enhanced Report Header */}
                    <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8">
                        <div className="text-center">
                            <div className="flex items-center justify-center mb-4">
                                <span className="text-4xl mr-3">📊</span>
                                <h1 className="text-4xl font-bold">BÁO CÁO TÀI CHÍNH DỰ ÁN</h1>
                            </div>
                            <h2 className="text-2xl mt-3 opacity-90">
                                {projects.find(p => p.id == selectedProject)?.name || 'Dự án'}
                            </h2>
                            <div className="mt-4 bg-white/20 rounded-lg p-4 inline-block">
                                <p className="text-lg">
                                    📅 Từ ngày: {new Date(fromDate).toLocaleDateString('vi-VN')} - Đến ngày: {new Date(toDate).toLocaleDateString('vi-VN')}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Enhanced Summary Cards */}
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6 shadow-lg">
                                <div className="flex items-center">
                                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                                        <span className="text-2xl">💰</span>
                                    </div>
                                    <div>
                                        <p className="text-sm text-green-600 font-medium">Tổng Thu</p>
                                        <p className="text-xl font-bold text-green-800">
                                            {Number(pnlData.income || 0).toLocaleString('vi-VN')} VNĐ
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <div className="flex items-center">
                                    <div className="text-red-600 text-2xl mr-3">💸</div>
                                    <div>
                                        <p className="text-sm text-red-600 font-medium">Tổng Chi</p>
                                        <p className="text-xl font-bold text-red-800">
                                            {Number(pnlData.expense || 0).toLocaleString('vi-VN')} VNĐ
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className={`border rounded-lg p-4 ${Number(pnlData.profit || 0) >= 0
                                ? 'bg-green-50 border-green-200'
                                : 'bg-red-50 border-red-200'
                                }`}>
                                <div className="flex items-center">
                                    <div className={`text-2xl mr-3 ${Number(pnlData.profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                                        }`}>
                                        {Number(pnlData.profit || 0) >= 0 ? '📈' : '📉'}
                                    </div>
                                    <div>
                                        <p className={`text-sm font-medium ${Number(pnlData.profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                                            }`}>
                                            Lãi/Lỗ
                                        </p>
                                        <p className={`text-xl font-bold ${Number(pnlData.profit || 0) >= 0 ? 'text-green-800' : 'text-red-800'
                                            }`}>
                                            {Number(pnlData.profit || 0).toLocaleString('vi-VN')} VNĐ
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <div className="flex items-center">
                                    <div className="text-blue-600 text-2xl mr-3">📊</div>
                                    <div>
                                        <p className="text-sm text-blue-600 font-medium">Số Giao Dịch</p>
                                        <p className="text-xl font-bold text-blue-800">
                                            {transactions.length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Chart Section */}
                        {pnlData.monthlyData && Object.keys(pnlData.monthlyData).length > 0 && (
                            <div className="bg-gray-50 rounded-lg p-6 mb-6">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Biểu Đồ Thu Chi Theo Tháng</h3>
                                <div className="space-y-4">
                                    {Object.entries(pnlData.monthlyData).map(([month, data]) => (
                                        <div key={month} className="flex items-center space-x-4">
                                            <div className="w-24 text-sm font-medium text-gray-600">{month}</div>
                                            <div className="flex-1 bg-white rounded-lg p-3 shadow-sm">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-green-600 font-medium">
                                                        Thu: {Number(data.income || 0).toLocaleString('vi-VN')} VNĐ
                                                    </span>
                                                    <span className="text-red-600 font-medium">
                                                        Chi: {Number(data.expense || 0).toLocaleString('vi-VN')} VNĐ
                                                    </span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div className="flex h-2">
                                                        <div
                                                            className="bg-green-500 rounded-l-full"
                                                            style={{
                                                                width: `${Math.max(0, (data.income || 0) / Math.max(data.income || 0, data.expense || 0, 1) * 100)}%`
                                                            }}
                                                        ></div>
                                                        <div
                                                            className="bg-red-500 rounded-r-full"
                                                            style={{
                                                                width: `${Math.max(0, (data.expense || 0) / Math.max(data.income || 0, data.expense || 0, 1) * 100)}%`
                                                            }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Transactions Table */}
                        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-800">Chi Tiết Giao Dịch</h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    {transactions.length} giao dịch trong khoảng thời gian được chọn
                                </p>
                            </div>

                            <div className="overflow-x-auto print-table-container">
                                <table className="min-w-full divide-y divide-gray-200 print-table">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Ngày hiệu lực
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Ngày giao dịch
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Số GD
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Nội dung
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Số tiền rút ra
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Số tiền gửi vào
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Số dư
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {transactions.map((transaction, index) => (
                                            <tr key={transaction.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {new Date(transaction.value_date).toLocaleDateString('vi-VN')}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {new Date(transaction.transaction_date).toLocaleString('vi-VN')}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {transaction.ref_no || '-'}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                                                    <div className="truncate" title={transaction.description}>
                                                        {transaction.description}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                                                    {transaction.amount_withdrawn ? Number(transaction.amount_withdrawn).toLocaleString('vi-VN') + ' VNĐ' : '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                                                    {transaction.amount_deposited ? Number(transaction.amount_deposited).toLocaleString('vi-VN') + ' VNĐ' : '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                                    {Number(transaction.balance || 0).toLocaleString('vi-VN')} VNĐ
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="text-center text-sm text-gray-500 border-t border-gray-200 pt-4 mt-6">
                            <p>Báo cáo được tạo tự động bởi HTN Projects</p>
                            <p>Ngày tạo: {new Date().toLocaleString('vi-VN')}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Empty state */}
            {!pnlData && !loading && selectedProject && (
                <div className="card p-8 text-center">
                    <div className="text-gray-400 text-6xl mb-4">📊</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có dữ liệu</h3>
                    <p className="text-gray-600">Không tìm thấy dữ liệu P&L cho dự án đã chọn trong khoảng thời gian này.</p>
                </div>
            )}

            {/* Loading state */}
            {loading && (
                <div className="card p-8 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Đang tải báo cáo...</p>
                </div>
            )}
        </div>
    );
}