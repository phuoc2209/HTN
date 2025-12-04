import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';

export default function AuditTrail({ objectType, objectId }) {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);

    const load = async () => {
        setLoading(true);
        try {
            const res = await apiFetch(`/audit-logs?object_type=${objectType}&object_id=${objectId}`);
            if (res.success) setLogs(res.data);
        } catch (e) {
            console.error('Lỗi tải audit trail');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (objectType && objectId) load();
    }, [objectType, objectId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-sm text-gray-600">Đang tải lịch sử...</span>
            </div>
        );
    }

    return (
        <div className="border border-gray-200 rounded-lg">
            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                <h4 className="text-sm font-medium text-gray-900">Lịch sử thay đổi</h4>
            </div>

            {logs.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                    <span className="text-4xl block mb-2">📝</span>
                    <p>Chưa có lịch sử thay đổi</p>
                </div>
            ) : (
                <div className="max-h-80 overflow-y-auto">
                    {logs.map((log, index) => (
                        <div key={log.id} className={`p-4 ${index !== logs.length - 1 ? 'border-b border-gray-100' : ''}`}>
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-2">
                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${log.action === 'create' ? 'bg-green-100 text-green-800' :
                                            log.action === 'update' ? 'bg-blue-100 text-blue-800' :
                                                log.action === 'delete' ? 'bg-red-100 text-red-800' :
                                                    'bg-gray-100 text-gray-800'
                                            }`}>
                                            {log.action === 'create' ? 'Tạo mới' :
                                                log.action === 'update' ? 'Cập nhật' :
                                                    log.action === 'delete' ? 'Xóa' : log.action}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            {new Date(log.created_at).toLocaleString('vi-VN')}
                                        </span>
                                    </div>

                                    {log.changes && Object.keys(log.changes).length > 0 && (
                                        <div className="mt-2 text-xs text-gray-600">
                                            <details className="cursor-pointer">
                                                <summary className="hover:text-gray-800">Xem chi tiết thay đổi</summary>
                                                <div className="mt-2 space-y-1">
                                                    {Object.entries(log.changes).map(([field, change]) => (
                                                        <div key={field} className="flex items-center space-x-2">
                                                            <span className="font-medium">{field}:</span>
                                                            <span className="text-red-600 line-through">{change.old || 'null'}</span>
                                                            <span>→</span>
                                                            <span className="text-green-600">{change.new || 'null'}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </details>
                                        </div>
                                    )}
                                </div>

                                <div className="text-xs text-gray-400">
                                    {log.username || 'N/A'}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
