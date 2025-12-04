import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const useNotificationContext = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotificationContext must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const { isAuthenticated } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isConnected, setIsConnected] = useState(false);

    // Lấy danh sách thông báo
    const fetchNotifications = async () => {
        try {
            // Bỏ qua nếu chưa đăng nhập hoặc đang ở trang auth
            const onAuth = window.location?.pathname?.startsWith('/auth');
            const token = localStorage.getItem('token');
            if (!token || !isAuthenticated || onAuth) return;

            const response = await api.get('/notifications');
            const data = Array.isArray(response.data) ? response.data : [];
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.isRead).length);
        } catch (error) {
            // Im lặng với 401 để tránh vòng lặp/console spam khi chưa đăng nhập
            if (error?.response?.status !== 401) {
                console.error('Lỗi lấy thông báo:', error);
            }
        }
    };

    // Đánh dấu đã đọc
    const markAsRead = async (notificationId) => {
        try {
            await api.put(`/notifications/${notificationId}/read`);
            setNotifications(prev =>
                prev.map(n =>
                    n.id === notificationId ? { ...n, isRead: true } : n
                )
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Lỗi đánh dấu đã đọc:', error);
        }
    };

    // Đánh dấu tất cả đã đọc
    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/mark-all-read');
            setNotifications(prev =>
                prev.map(n => ({ ...n, isRead: true }))
            );
            setUnreadCount(0);
        } catch (error) {
            console.error('Lỗi đánh dấu tất cả đã đọc:', error);
        }
    };

    // Xóa thông báo
    const deleteNotification = async (notificationId) => {
        try {
            await api.delete(`/notifications/${notificationId}`);
            setNotifications(prev => prev.filter(n => n.id !== notificationId));
            setUnreadCount(prev => {
                const deletedNotification = notifications.find(n => n.id === notificationId);
                return deletedNotification && !deletedNotification.isRead ?
                    Math.max(0, prev - 1) : prev;
            });
        } catch (error) {
            console.error('Lỗi xóa thông báo:', error);
        }
    };

    // Gửi thông báo
    const sendNotification = async (data) => {
        try {
            const response = await api.post('/notifications', data);
            return response.data;
        } catch (error) {
            console.error('Lỗi gửi thông báo:', error);
            throw error;
        }
    };

    // Thiết lập WebSocket connection (nếu có)
    useEffect(() => {
        // Chỉ bật connection khi đã đăng nhập
        if (!isAuthenticated) return;
        setIsConnected(true);
        return () => setIsConnected(false);
    }, [isAuthenticated]);

    useEffect(() => {
        fetchNotifications();
    }, [isAuthenticated]);

    const value = {
        notifications,
        unreadCount,
        isConnected,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        sendNotification
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};
