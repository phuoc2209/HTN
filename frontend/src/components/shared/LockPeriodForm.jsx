import { useState } from 'react';
import Button from './UI/Button';
import { apiFetch } from '../../lib/api';

export default function LockPeriodForm() {
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('info');

    const submit = async () => {
        if (!from || !to) {
            setMessageType('error');
            setMessage('Vui lòng chọn khoảng thời gian');
            return;
        }

        if (new Date(from) > new Date(to)) {
            setMessageType('error');
            setMessage('Ngày bắt đầu phải nhỏ hơn ngày kết thúc');
            return;
        }

        setLoading(true);
        setMessage('');
        try {
            const res = await apiFetch('/transactions/lock-period', {
                method: 'POST',
                body: JSON.stringify({ from, to })
            });

            if (res.success) {
                setMessageType('success');
                setMessage(`Đã khoá kỳ từ ${from} đến ${to}`);
                setFrom('');
                setTo('');
            } else {
                setMessageType('error');
                setMessage('Lỗi khoá kỳ');
            }
        } catch (e) {
            setMessageType('error');
            setMessage('Lỗi khoá kỳ');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Từ ngày
                    </label>
                    <input
                        type="date"
                        value={from}
                        onChange={(e) => setFrom(e.target.value)}
                        className="input-field"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Đến ngày
                    </label>
                    <input
                        type="date"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        className="input-field"
                        required
                    />
                </div>

                <div>
                    <Button
                        onClick={submit}
                        disabled={loading || !from || !to}
                        className="w-full"
                    >
                        {loading ? 'Đang khoá...' : '🔒 Khoá kỳ'}
                    </Button>
                </div>
            </div>

            {message && (
                <div className={`p-4 rounded-lg ${messageType === 'success'
                        ? 'bg-green-50 text-green-800 border border-green-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}>
                    <div className="flex items-center">
                        <span className="text-lg mr-2">
                            {messageType === 'success' ? '✅' : '❌'}
                        </span>
                        <span className="font-medium">{message}</span>
                    </div>
                </div>
            )}

            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start">
                    <span className="text-yellow-600 mr-2 mt-0.5">⚠️</span>
                    <div className="text-sm text-yellow-800">
                        <p className="font-medium mb-1">Lưu ý quan trọng:</p>
                        <ul className="space-y-1 text-xs">
                            <li>• Khoá kỳ sẽ ngăn chặn chỉnh sửa tất cả giao dịch trong khoảng thời gian đã chọn</li>
                            <li>• Thao tác này không thể hoàn tác</li>
                            <li>• Chỉ admin mới có quyền khoá kỳ</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
