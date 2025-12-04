import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import DataTable from '../../components/shared/DataTable';

const auditColumns = [
    {
        key: 'createdAt',
        title: 'Thời gian',
        render: (val) => new Date(val).toLocaleString('vi-VN')
    },
    {
        key: 'action',
        title: 'Hành động',
        render: (val) => {
            const actionMap = {
                'CREATE': 'Tạo mới',
                'UPDATE': 'Cập nhật',
                'DELETE': 'Xóa',
                'ASSIGN': 'Gán dự án',
                'SPLIT': 'Chia giao dịch',
                'RECONCILE': 'Đối soát'
            };
            return actionMap[val] || val;
        }
    },
    {
        key: 'objectType',
        title: 'Đối tượng',
        render: (val) => {
            const typeMap = {
                'transactions': 'Giao dịch',
                'projects': 'Dự án',
                'users': 'Người dùng',
                'partners': 'Đối tác'
            };
            return typeMap[val] || val;
        }
    },
    {
        key: 'userId',
        title: 'Người thực hiện',
        render: (val, log) => {
            console.log('Rendering user column:', { val, log, userName: log?.userName });
            if (log && log.userName) {
                return log.userName;
            }
            return val ? `User #${val}` : 'Hệ thống';
        }
    }
];

export default function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [userNamesCache, setUserNamesCache] = useState({});
    const [filters, setFilters] = useState({
        object_type: '',
        action: '',
        user_id: '',
        from_date: '',
        to_date: ''
    });
    const [showCleanupModal, setShowCleanupModal] = useState(false);
    const [cleanupLoading, setCleanupLoading] = useState(false);
    const [logStats, setLogStats] = useState(null);
    const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

    const loadLogs = async () => {
        console.log('Starting to load audit logs...');
        setLoading(true);
        try {
            // First try simple endpoint
            console.log('Trying simple endpoint...');
            const res = await apiFetch('/audit-logs/simple');
            console.log('Simple endpoint response:', res);
            if (res.success) {
                console.log('Simple endpoint success, setting logs:', res.data);
                console.log('First log structure:', res.data[0]);

                // Load user names for each log with caching
                const logsWithUserNames = await Promise.all(res.data.map(async (log) => {
                    console.log('Processing log (simple):', log);
                    if (log.userId) {
                        // Check cache first
                        if (userNamesCache[log.userId]) {
                            console.log('Using cached name for user', log.userId, ':', userNamesCache[log.userId]);
                            return { ...log, userName: userNamesCache[log.userId] };
                        }

                        try {
                            console.log('Loading user name for user', log.userId);
                            const userRes = await apiFetch(`/users/${log.userId}`);
                            if (userRes.success) {
                                const userName = userRes.data.name;
                                console.log('Loaded user name:', userName);
                                // Update cache
                                setUserNamesCache(prev => ({ ...prev, [log.userId]: userName }));
                                return { ...log, userName };
                            } else {
                                console.log('User not found or API error:', userRes.message);
                                return { ...log, userName: `User #${log.userId}` };
                            }
                        } catch (e) {
                            console.log('Could not load user name for user', log.userId, e);
                            return { ...log, userName: `User #${log.userId}` };
                        }
                    }
                    return log;
                }));

                setLogs(logsWithUserNames);
                setLoading(false);
                return;
            }
        } catch (e) {
            console.error('Lỗi tải audit logs (simple):', e);
        }

        try {
            // Fallback to filtered endpoint
            console.log('Trying filtered endpoint...');
            const queryParams = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) queryParams.append(key, value);
            });

            const queryString = queryParams.toString();
            const url = queryString ? `/audit-logs?${queryString}` : '/audit-logs';
            console.log('Filtered endpoint URL:', url);

            const res = await apiFetch(url);
            console.log('Filtered endpoint response:', res);
            if (res.success) {
                console.log('Filtered endpoint success, setting logs:', res.data);
                console.log('First log structure (filtered):', res.data[0]);

                // Load user names for each log with caching
                const logsWithUserNames = await Promise.all(res.data.map(async (log) => {
                    if (log.userId) {
                        // Check cache first
                        if (userNamesCache[log.userId]) {
                            return { ...log, userName: userNamesCache[log.userId] };
                        }

                        try {
                            const userRes = await apiFetch(`/users/${log.userId}`);
                            if (userRes.success) {
                                const userName = userRes.data.name;
                                // Update cache
                                setUserNamesCache(prev => ({ ...prev, [log.userId]: userName }));
                                return { ...log, userName };
                            }
                        } catch (e) {
                            console.log('Could not load user name for user', log.userId);
                        }
                    }
                    return log;
                }));

                setLogs(logsWithUserNames);
            }
        } catch (e) {
            console.error('Lỗi tải audit logs (filtered):', e);
        } finally {
            console.log('Setting loading to false');
            setLoading(false);
        }
    };

    const loadUsers = async () => {
        try {
            const res = await apiFetch('/users');
            if (res.success) {
                setUsers(res.data);
            }
        } catch (e) {
            console.error('Lỗi tải danh sách users:', e);
        }
    };

    useEffect(() => {
        loadUsers();
        loadLogs();
        loadLogStats();
    }, []);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const applyFilters = () => {
        loadLogsWithFilters();
    };

    const loadLogsWithFilters = async () => {
        console.log('Loading logs with filters:', filters);
        setLoading(true);
        try {
            const queryParams = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) queryParams.append(key, value);
            });

            const queryString = queryParams.toString();
            const url = queryString ? `/audit-logs?${queryString}` : '/audit-logs';
            console.log('Filtered endpoint URL:', url);

            const res = await apiFetch(url);
            console.log('Filtered endpoint response:', res);
            if (res.success) {
                console.log('Filtered endpoint success, setting logs:', res.data);
                console.log('First log structure (filtered):', res.data[0]);

                // Load user names for each log with caching
                const logsWithUserNames = await Promise.all(res.data.map(async (log) => {
                    console.log('Processing log:', log);
                    if (log.userId) {
                        // Check cache first
                        if (userNamesCache[log.userId]) {
                            console.log('Using cached name for user', log.userId, ':', userNamesCache[log.userId]);
                            return { ...log, userName: userNamesCache[log.userId] };
                        }

                        try {
                            console.log('Loading user name for user', log.userId);
                            const userRes = await apiFetch(`/users/${log.userId}`);
                            if (userRes.success) {
                                const userName = userRes.data.name;
                                console.log('Loaded user name:', userName);
                                // Update cache
                                setUserNamesCache(prev => ({ ...prev, [log.userId]: userName }));
                                return { ...log, userName };
                            } else {
                                console.log('User not found or API error:', userRes.message);
                                return { ...log, userName: `User #${log.userId}` };
                            }
                        } catch (e) {
                            console.log('Could not load user name for user', log.userId, e);
                            return { ...log, userName: `User #${log.userId}` };
                        }
                    }
                    return log;
                }));

                setLogs(logsWithUserNames);
            }
        } catch (e) {
            console.error('Lỗi tải audit logs (filtered):', e);
        } finally {
            console.log('Setting loading to false');
            setLoading(false);
        }
    };

    const clearFilters = () => {
        setFilters({
            object_type: '',
            action: '',
            user_id: '',
            from_date: '',
            to_date: ''
        });
        // Load all logs when clearing filters
        loadLogs();
    };

    const loadLogStats = async () => {
        try {
            const res = await apiFetch('/audit-logs/stats');
            if (res.success) {
                setLogStats(res.data);
            }
        } catch (e) {
            console.error('Lỗi tải thống kê nhật ký:', e);
        }
    };

    const handleCleanup = async (cleanupData) => {
        setCleanupLoading(true);
        try {
            const res = await apiFetch('/audit-logs/cleanup', {
                method: 'POST',
                body: JSON.stringify(cleanupData)
            });

            if (res.success) {
                setNotification({
                    show: true,
                    message: res.message,
                    type: 'success'
                });
                setShowCleanupModal(false);
                loadLogs(); // Reload logs
                loadLogStats(); // Reload stats
            } else {
                setNotification({
                    show: true,
                    message: res.message || 'Có lỗi xảy ra khi xóa nhật ký',
                    type: 'error'
                });
            }
        } catch (e) {
            console.error('Lỗi xóa nhật ký:', e);
            setNotification({
                show: true,
                message: 'Có lỗi xảy ra khi xóa nhật ký',
                type: 'error'
            });
        } finally {
            setCleanupLoading(false);
        }
    };

    return (
        <div className="p-6 space-y-8">
            {/* Enhanced Header Section */}
            <div className="text-center">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    📝 Nhật ký hệ thống
                </h1>
                <p className="mt-3 text-lg text-gray-600">Theo dõi hoạt động và thay đổi trong hệ thống</p>
                {logStats && (
                    <div className="mt-4 flex justify-center">
                        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-3 rounded-full border border-indigo-200">
                            <div className="flex items-center space-x-6 text-sm font-medium text-indigo-700">
                                <span>📊 Tổng: <strong>{logStats.totalCount}</strong> bản ghi</span>
                                <span>⚠️ Nhật ký cũ: <strong className="text-orange-600">{logStats.oldLogsCount}</strong></span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Notification */}
            {notification.show && (
                <div className={`p-4 rounded-lg border ${notification.type === 'success'
                    ? 'bg-green-50 text-green-800 border-green-200'
                    : 'bg-red-50 text-red-800 border-red-200'
                    }`}>
                    <div className="flex items-center justify-between">
                        <span className="font-medium">{notification.message}</span>
                        <button
                            onClick={() => setNotification({ show: false, message: '', type: 'success' })}
                            className="ml-4 text-gray-400 hover:text-gray-600"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}

            {/* Cleanup Button */}
            <div className="text-center">
                <button
                    onClick={() => setShowCleanupModal(true)}
                    className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                    🗑️ Xóa nhật ký cũ
                </button>
            </div>

            {/* Enhanced Filters */}
            <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl shadow-lg">
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <span className="text-2xl">🔍</span>
                        <h3 className="text-lg font-semibold text-gray-900">Bộ lọc nhật ký</h3>
                    </div>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Loại đối tượng
                            </label>
                            <select
                                value={filters.object_type}
                                onChange={(e) => handleFilterChange('object_type', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Tất cả</option>
                                <option value="transactions">Giao dịch</option>
                                <option value="projects">Dự án</option>
                                <option value="users">Người dùng</option>
                                <option value="partners">Đối tác</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Hành động
                            </label>
                            <select
                                value={filters.action}
                                onChange={(e) => handleFilterChange('action', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Tất cả</option>
                                <option value="CREATE">Tạo mới</option>
                                <option value="UPDATE">Cập nhật</option>
                                <option value="DELETE">Xóa</option>
                                <option value="ASSIGN">Gán dự án</option>
                                <option value="SPLIT">Chia giao dịch</option>
                                <option value="RECONCILE">Đối soát</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Người thực hiện
                            </label>
                            <select
                                value={filters.user_id}
                                onChange={(e) => handleFilterChange('user_id', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Tất cả người dùng</option>
                                {users.map(user => (
                                    <option key={user.id} value={user.id}>
                                        {user.name} ({user.email})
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
                                value={filters.from_date}
                                onChange={(e) => handleFilterChange('from_date', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Đến ngày
                            </label>
                            <input
                                type="date"
                                value={filters.to_date}
                                onChange={(e) => handleFilterChange('to_date', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div className="flex items-end space-x-2">
                            <button
                                onClick={applyFilters}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                Áp dụng
                            </button>
                            <button
                                onClick={clearFilters}
                                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                            >
                                Xóa bộ lọc
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Enhanced Audit Logs Table */}
            <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <span className="text-2xl">📊</span>
                            <h3 className="text-lg font-semibold text-gray-900">
                                Danh sách nhật ký ({logs.length} bản ghi)
                            </h3>
                        </div>
                        <div className="bg-indigo-100 px-4 py-2 rounded-full">
                            <span className="text-sm font-medium text-indigo-800">
                                📈 Theo dõi hoạt động
                            </span>
                        </div>
                    </div>
                </div>
                <div className="p-6">
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            <span className="ml-2 text-gray-600">Đang tải...</span>
                        </div>
                    ) : logs.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <span className="text-4xl block mb-2">📝</span>
                            <p>Không có nhật ký nào</p>
                            <button
                                onClick={() => {
                                    console.log('Current logs state:', logs);
                                    console.log('Current loading state:', loading);
                                }}
                                className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
                            >
                                Debug Info
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {auditColumns.map((col) => (
                                            <th
                                                key={col.key}
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                {col.title}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {logs.map((log) => {
                                        console.log('Rendering log:', log);
                                        return (
                                            <tr key={log.id} className="hover:bg-gray-50">
                                                {auditColumns.map((col) => {
                                                    const value = log[col.key];
                                                    console.log(`Column ${col.key}:`, value);
                                                    return (
                                                        <td key={col.key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                            {col.render ? col.render(value, log) : value}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Cleanup Modal */}
            {showCleanupModal && (
                <CleanupModal
                    onClose={() => setShowCleanupModal(false)}
                    onCleanup={handleCleanup}
                    loading={cleanupLoading}
                    logStats={logStats}
                />
            )}
        </div>
    );
}

// Cleanup Modal Component
function CleanupModal({ onClose, onCleanup, loading, logStats }) {
    const [cleanupData, setCleanupData] = useState({
        daysToKeep: 30,
        objectType: '',
        action: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onCleanup(cleanupData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Xóa nhật ký cũ</h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Giữ lại nhật ký trong (ngày)
                        </label>
                        <select
                            value={cleanupData.daysToKeep}
                            onChange={(e) => setCleanupData({ ...cleanupData, daysToKeep: parseInt(e.target.value) })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value={7}>7 ngày</option>
                            <option value={15}>15 ngày</option>
                            <option value={30}>30 ngày</option>
                            <option value={60}>60 ngày</option>
                            <option value={90}>90 ngày</option>
                            <option value={180}>180 ngày</option>
                            <option value={365}>1 năm</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Loại đối tượng (tùy chọn)
                        </label>
                        <select
                            value={cleanupData.objectType}
                            onChange={(e) => setCleanupData({ ...cleanupData, objectType: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Tất cả</option>
                            <option value="transactions">Giao dịch</option>
                            <option value="projects">Dự án</option>
                            <option value="users">Người dùng</option>
                            <option value="partners">Đối tác</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Hành động (tùy chọn)
                        </label>
                        <select
                            value={cleanupData.action}
                            onChange={(e) => setCleanupData({ ...cleanupData, action: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Tất cả</option>
                            <option value="CREATE">Tạo mới</option>
                            <option value="UPDATE">Cập nhật</option>
                            <option value="DELETE">Xóa</option>
                            <option value="ASSIGN">Phân công</option>
                            <option value="SPLIT">Chia tách</option>
                        </select>
                    </div>

                    {logStats && (
                        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-sm text-yellow-800">
                                <strong>Cảnh báo:</strong> Hành động này sẽ xóa vĩnh viễn các nhật ký cũ hơn {cleanupData.daysToKeep} ngày.
                                Hiện tại có <strong>{logStats.oldLogsCount}</strong> nhật ký cũ hơn 30 ngày.
                            </p>
                        </div>
                    )}

                    <div className="flex justify-end space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                            disabled={loading}
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                            disabled={loading}
                        >
                            {loading ? 'Đang xóa...' : 'Xóa nhật ký cũ'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}