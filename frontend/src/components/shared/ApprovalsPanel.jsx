import { useEffect, useState } from 'react';
import Button from './UI/Button';
import { apiFetch } from '../../lib/api';

export default function ApprovalsPanel({ transactionId, approverUserId }) {
    const [pending, setPending] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const load = async () => {
        setLoading(true);
        try {
            const res = await apiFetch(`/approvals?transaction_id=${transactionId}`);
            if (res.success && res.data.length > 0) {
                setPending(res.data[0]);
            } else {
                setPending(null);
            }
        } catch (e) {
            console.error('Lỗi tải phê duyệt');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (transactionId) load();
    }, [transactionId]);

    const request = async () => {
        setLoading(true);
        setMessage('');
        try {
            const res = await apiFetch('/approvals', {
                method: 'POST',
                body: JSON.stringify({
                    transaction_id: transactionId,
                    approver_user_id: approverUserId
                })
            });
            if (res.success) {
                setMessage('Đã gửi yêu cầu phê duyệt');
                await load();
            } else {
                setMessage('Lỗi gửi yêu cầu');
            }
        } catch (e) {
            setMessage('Lỗi gửi yêu cầu phê duyệt');
        } finally {
            setLoading(false);
        }
    };

    const approve = async (id) => {
        setLoading(true);
        setMessage('');
        try {
            const res = await apiFetch(`/approvals/${id}/approve`, { method: 'POST' });
            if (res.success) {
                setMessage('Đã phê duyệt');
                await load();
            } else {
                setMessage('Lỗi phê duyệt');
            }
        } catch (e) {
            setMessage('Lỗi phê duyệt');
        } finally {
            setLoading(false);
        }
    };

    const reject = async (id) => {
        setLoading(true);
        setMessage('');
        try {
            const res = await apiFetch(`/approvals/${id}/reject`, { method: 'POST' });
            if (res.success) {
                setMessage('Đã từ chối');
                await load();
            } else {
                setMessage('Lỗi từ chối');
            }
        } catch (e) {
            setMessage('Lỗi từ chối');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-sm text-gray-600">Đang tải...</span>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {!pending ? (
                <div className="text-center">
                    <Button
                        onClick={request}
                        disabled={loading}
                        className="w-full"
                    >
                        📝 Yêu cầu phê duyệt
                    </Button>
                </div>
            ) : (
                <div className="space-y-3">
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-center">
                            <span className="text-yellow-600 mr-2">⏳</span>
                            <span className="text-sm font-medium text-yellow-800">
                                Chờ phê duyệt
                            </span>
                        </div>
                        <p className="text-xs text-yellow-700 mt-1">
                            Yêu cầu gửi lúc: {new Date(pending.created_at).toLocaleString('vi-VN')}
                        </p>
                    </div>

                    <div className="flex space-x-2">
                        <Button
                            onClick={() => approve(pending.id)}
                            disabled={loading}
                            className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                            ✅ Duyệt
                        </Button>
                        <Button
                            onClick={() => reject(pending.id)}
                            disabled={loading}
                            variant="secondary"
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                        >
                            ❌ Từ chối
                        </Button>
                    </div>
                </div>
            )}

            {message && (
                <div className={`p-3 rounded-lg text-sm ${message.includes('Lỗi')
                        ? 'bg-red-50 text-red-800 border border-red-200'
                        : 'bg-green-50 text-green-800 border border-green-200'
                    }`}>
                    {message}
                </div>
            )}
        </div>
    );
}
