import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import Button from '../../components/shared/UI/Button';
import AuditTrail from '../../components/shared/AuditTrail';

export default function TransactionDetail() {
    const { id } = useParams();
    const [transaction, setTransaction] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTransaction();
    }, [id]);

    const loadTransaction = async () => {
        try {
            const res = await apiFetch(`/transactions/${id}`);
            if (res.success) setTransaction(res.data);
        } catch (e) {
            console.error('Lỗi tải giao dịch');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="space-y-3">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-4 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!transaction) {
        return (
            <div className="p-6">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900">Không tìm thấy giao dịch</h1>
                    <Button onClick={() => window.history.back()} className="mt-4">
                        Quay lại
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="mb-8">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Chi tiết Giao dịch</h1>
                        <p className="mt-2 text-gray-600">ID: {transaction.id}</p>
                    </div>
                    <Button onClick={() => window.history.back()} variant="secondary">
                        ← Quay lại
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Thông tin cơ bản</h3>
                    <dl className="space-y-4">
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Ngày hạch toán</dt>
                            <dd className="mt-1 text-sm text-gray-900">{transaction.transaction_date}</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Ngày giá trị</dt>
                            <dd className="mt-1 text-sm text-gray-900">{transaction.value_date}</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Số tiền</dt>
                            <dd className="mt-1 text-sm text-gray-900">
                                <span className={`font-medium ${transaction.direction === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                    {Number(transaction.amount || 0).toLocaleString('vi-VN')} VNĐ
                                </span>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Loại</dt>
                            <dd className="mt-1">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${transaction.direction === 'income'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                    }`}>
                                    {transaction.direction === 'income' ? 'Thu' : 'Chi'}
                                </span>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Số dư sau giao dịch</dt>
                            <dd className="mt-1 text-sm text-gray-900">
                                {Number(transaction.balance || 0).toLocaleString('vi-VN')} VNĐ
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Mô tả</dt>
                            <dd className="mt-1 text-sm text-gray-900">{transaction.description}</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Mã tham chiếu</dt>
                            <dd className="mt-1 text-sm text-gray-900">{transaction.ref_no || 'N/A'}</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Đối tác</dt>
                            <dd className="mt-1 text-sm text-gray-900">{transaction.counterparty || 'N/A'}</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Kênh giao dịch</dt>
                            <dd className="mt-1 text-sm text-gray-900">{transaction.channel || 'N/A'}</dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Phí ngân hàng</dt>
                            <dd className="mt-1 text-sm text-gray-900">
                                {Number(transaction.bank_fee || 0).toLocaleString('vi-VN')} VNĐ
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Trạng thái</dt>
                            <dd className="mt-1">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${transaction.status === 'new' ? 'bg-gray-100 text-gray-800' :
                                    transaction.status === 'classified' ? 'bg-blue-100 text-blue-800' :
                                        transaction.status === 'assigned' ? 'bg-yellow-100 text-yellow-800' :
                                            transaction.status === 'reconciled' ? 'bg-green-100 text-green-800' :
                                                'bg-red-100 text-red-800'
                                    }`}>
                                    {transaction.status === 'new' ? 'Mới' :
                                        transaction.status === 'classified' ? 'Đã phân loại' :
                                            transaction.status === 'assigned' ? 'Đã gán' :
                                                transaction.status === 'reconciled' ? 'Đã đối soát' :
                                                    'Đã khoá'}
                                </span>
                            </dd>
                        </div>
                    </dl>
                </div>

                <div className="card p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Thông tin phân loại</h3>
                    <dl className="space-y-4">
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Dự án</dt>
                            <dd className="mt-1 text-sm text-gray-900">
                                {transaction.project_name || 'Chưa gán dự án'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">Danh mục</dt>
                            <dd className="mt-1 text-sm text-gray-900">
                                {transaction.category_name || 'Chưa phân loại'}
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>

            {/* Audit Trail */}
            <div className="mt-8">
                <AuditTrail objectType="transactions" objectId={id} />
            </div>
        </div>
    );
}

