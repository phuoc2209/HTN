import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/shared/DataTable';
import TransactionAssign from '../../components/shared/TransactionAssign';
import Button from '../../components/shared/UI/Button';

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
            <div
                className="min-w-[300px] max-w-[500px] break-words text-left leading-relaxed"
                title={val}
                style={{ wordBreak: 'break-word' }}
            >
                {val}
            </div>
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
    {
        key: 'status', title: 'Trạng thái', render: (val) => {
            const statusMap = {
                'new': { label: 'Mới', class: 'bg-gray-100 text-gray-800' },
                'assigned': { label: 'Đã gán', class: 'bg-yellow-100 text-yellow-800' }
            };
            const status = statusMap[val] || { label: val, class: 'bg-gray-100 text-gray-800' };
            return (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.class}`}>
                    {status.label}
                </span>
            );
        }
    },
];

export default function TransactionsPage() {
    const navigate = useNavigate();
    const [selectedId, setSelectedId] = useState(null);
    const [selectedTransactions, setSelectedTransactions] = useState([]);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    const getEndpoint = () => {
        let endpoint = '/transactions?limit=50';
        if (filter !== 'all') {
            endpoint += `&status=${filter}`;
        }
        if (searchTerm.trim()) {
            endpoint += `&search=${encodeURIComponent(searchTerm.trim())}`;
        }
        return endpoint;
    };

    return (
        <div className="p-6 space-y-8">
            {/* Enhanced Header Section */}
            <div className="text-center">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    💳 Quản lý Giao dịch
                </h1>
                <p className="mt-3 text-lg text-gray-600">Xem và quản lý các giao dịch ngân hàng</p>
                <div className="mt-4 flex justify-center">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-3 rounded-full border border-blue-200">
                        <span className="text-sm font-medium text-blue-700">
                            🔍 Tìm kiếm và lọc giao dịch
                        </span>
                    </div>
                </div>
            </div>

            {/* Enhanced Search and Filter Controls */}
            <div className="bg-gradient-to-r from-white to-gray-50 p-6 rounded-xl shadow-lg border border-gray-200">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div className="flex flex-col sm:flex-row gap-4 flex-1">
                        <div className="relative flex-1 sm:min-w-[350px]">
                            <div className="flex items-center space-x-2 mb-2">
                                <span className="text-lg">🔍</span>
                                <span className="text-sm font-semibold text-gray-700">Tìm kiếm giao dịch</span>
                            </div>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Nhập từ khóa tìm kiếm..."
                                    className="w-full input-field pl-12 pr-4 text-lg"
                                />
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <svg className="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <div>
                                <div className="flex items-center space-x-2 mb-2">
                                    <span className="text-lg">📊</span>
                                    <span className="text-sm font-semibold text-gray-700">Bộ lọc</span>
                                </div>
                                <select
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                    className="input-field min-w-[140px] text-lg"
                                >
                                    <option value="all">Tất cả</option>
                                    <option value="new">Mới</option>
                                    <option value="assigned">Đã gán</option>
                                </select>
                            </div>

                            <div className="flex items-end">
                                <Button
                                    onClick={() => navigate('/import')}
                                    className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 whitespace-nowrap px-6 py-3 text-lg"
                                >
                                    📤 Import mới
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Enhanced Active Filters Display */}
            {(searchTerm || filter !== 'all') && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center space-x-2">
                                <span className="text-lg">🎯</span>
                                <span className="text-sm font-semibold text-blue-800">Bộ lọc đang áp dụng:</span>
                            </div>
                            {searchTerm && (
                                <span className="inline-flex items-center px-4 py-2 rounded-full text-sm bg-blue-100 text-blue-800 font-medium shadow-sm">
                                    🔍 "{searchTerm}"
                                </span>
                            )}
                            {filter !== 'all' && (
                                <span className="inline-flex items-center px-4 py-2 rounded-full text-sm bg-blue-100 text-blue-800 font-medium shadow-sm">
                                    📊 {filter === 'new' ? 'Mới' : 'Đã gán'}
                                </span>
                            )}
                        </div>
                        <Button
                            onClick={() => {
                                setSearchTerm('');
                                setFilter('all');
                            }}
                            className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 whitespace-nowrap px-4 py-2"
                        >
                            🔄 Xóa bộ lọc
                        </Button>
                    </div>
                </div>
            )}

            <TransactionAssign
                selectedTransactions={selectedTransactions}
                onComplete={() => {
                    setSelectedTransactions([]);
                    // Refresh the table
                    window.location.reload();
                }}
            />

            {/* Enhanced Data Table Section */}
            <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <span className="text-2xl">📊</span>
                        <h3 className="text-lg font-semibold text-gray-900">Danh sách giao dịch</h3>
                    </div>
                </div>
                <DataTable
                    endpoint={getEndpoint()}
                    columns={transactionColumns}
                    onRowSelect={setSelectedId}
                    selectedId={selectedId}
                    onSelectionChange={setSelectedTransactions}
                    selectable={true}
                />
            </div>

            {/* Enhanced Transaction Details Section */}
            {selectedId && (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                <span className="text-xl">✅</span>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900">Chi tiết giao dịch</h3>
                        </div>
                        <div className="flex items-center space-x-2 bg-green-100 px-4 py-2 rounded-full">
                            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                            <span className="text-sm font-medium text-green-800">Đã chọn</span>
                        </div>
                    </div>
                    <div className="bg-white/50 rounded-lg p-4 border border-green-200">
                        <p className="text-gray-700 text-lg">
                            🎯 Giao dịch đã được chọn. Sử dụng chức năng "Gán giao dịch" ở trên để gán vào dự án.
                        </p>
                    </div>
                </div>
            )}

            {/* Enhanced Empty State */}
            {!selectedId && (
                <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl shadow-lg p-12 text-center">
                    <div className="flex flex-col items-center">
                        <div className="animate-bounce mb-6">
                            <span className="text-8xl">💳</span>
                        </div>
                        <h3 className="text-2xl font-semibold text-gray-900 mb-3">Chọn giao dịch</h3>
                        <p className="text-gray-600 max-w-lg text-lg leading-relaxed">
                            🎯 Chọn một giao dịch từ bảng trên để xem chi tiết và thực hiện các thao tác
                        </p>
                        <div className="mt-6 flex items-center space-x-2 text-sm text-gray-500">
                            <span>💡</span>
                            <span>Tip: Sử dụng tìm kiếm để nhanh chóng tìm giao dịch cần thiết</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}


