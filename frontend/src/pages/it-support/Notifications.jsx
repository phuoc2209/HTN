import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState('all'); // all, unread, read

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await api.get('/it-support/notifications');
            setNotifications(response.data.notifications || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.put(`/it-support/notifications/${id}/read`);
            fetchNotifications();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/it-support/notifications/mark-all-read');
            fetchNotifications();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const filteredNotifications = notifications.filter(notif => {
        if (filter === 'unread') return !notif.is_read;
        if (filter === 'read') return notif.is_read;
        return true;
    });

    const getNotificationIcon = (type) => {
        const icons = {
            ticket_assigned: '📌',
            ticket_updated: '🔄',
            ticket_closed: '✅',
            ticket_reopened: '🔓',
            comment_added: '💬',
            mention: '👤'
        };
        return icons[type] || '🔔';
    };

    const getNotificationColor = (type) => {
        const colors = {
            ticket_assigned: 'bg-blue-100 border-blue-300',
            ticket_updated: 'bg-yellow-100 border-yellow-300',
            ticket_closed: 'bg-green-100 border-green-300',
            ticket_reopened: 'bg-orange-100 border-orange-300',
            comment_added: 'bg-purple-100 border-purple-300',
            mention: 'bg-pink-100 border-pink-300'
        };
        return colors[type] || 'bg-gray-100 border-gray-300';
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                    <span>🔔</span>
                    Thông Báo
                </h1>
                <p className="text-gray-600 mt-1">Theo dõi các cập nhật và hoạt động</p>
            </div>

            {/* Filters & Actions */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex gap-2">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'all'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Tất cả ({notifications.length})
                        </button>
                        <button
                            onClick={() => setFilter('unread')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'unread'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Chưa đọc ({notifications.filter(n => !n.is_read).length})
                        </button>
                        <button
                            onClick={() => setFilter('read')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'read'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Đã đọc ({notifications.filter(n => n.is_read).length})
                        </button>
                    </div>
                    <button
                        onClick={markAllAsRead}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                    >
                        ✓ Đánh dấu tất cả đã đọc
                    </button>
                </div>
            </div>

            {/* Notifications List */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            ) : filteredNotifications.length > 0 ? (
                <div className="space-y-3">
                    {filteredNotifications.map(notif => (
                        <div
                            key={notif.id}
                            className={`bg-white rounded-lg shadow-sm border-l-4 p-4 transition-all hover:shadow-md ${getNotificationColor(notif.type)
                                } ${!notif.is_read ? 'font-medium' : 'opacity-75'}`}
                        >
                            <div className="flex items-start gap-4">
                                <div className="text-3xl">{getNotificationIcon(notif.type)}</div>
                                <div className="flex-1">
                                    <h3 className="text-gray-900 mb-1">{notif.title}</h3>
                                    <p className="text-gray-600 text-sm mb-2">{notif.message}</p>
                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                        <span>{new Date(notif.created_at).toLocaleString('vi-VN')}</span>
                                        {notif.ticket_id && (
                                            <span className="text-blue-600">Ticket #{notif.ticket_id}</span>
                                        )}
                                    </div>
                                </div>
                                {!notif.is_read && (
                                    <button
                                        onClick={() => markAsRead(notif.id)}
                                        className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                                    >
                                        Đánh dấu đã đọc
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                    <div className="text-6xl mb-4">🔔</div>
                    <p className="text-gray-500 text-lg">Không có thông báo</p>
                </div>
            )}
        </div>
    );
};

export default Notifications;
