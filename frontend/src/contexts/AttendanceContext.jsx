import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

const AttendanceContext = createContext();

export const useAttendanceContext = () => {
    const context = useContext(AttendanceContext);
    if (!context) {
        throw new Error('useAttendanceContext must be used within an AttendanceProvider');
    }
    return context;
};

export const AttendanceProvider = ({ children }) => {
    const { isAuthenticated } = useAuth();
    const [currentShift, setCurrentShift] = useState(null);
    const [checkInStatus, setCheckInStatus] = useState(false);
    const [attendanceSettings, setAttendanceSettings] = useState({});
    const [userLocation, setUserLocation] = useState(null);

    // Lấy thông tin ca hiện tại
    const fetchCurrentShift = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token || !isAuthenticated) {
                return;
            }
            const response = await api.get('/hrms/timesheets/current-shift');
            setCurrentShift(response.data);
        } catch (error) {
            // Chỉ log error nếu không phải lỗi 401 (unauthorized)
            if (error?.response?.status !== 401) {
            console.error('Lỗi lấy ca hiện tại:', error);
            }
        }
    };

    // Lấy cài đặt chấm công
    const fetchAttendanceSettings = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token || !isAuthenticated) {
                return;
            }
            const response = await api.get('/hrms/timesheets/settings');
            const settings = {};
            if (Array.isArray(response.data)) {
            response.data.forEach(setting => {
                settings[setting.settingKey] = setting.settingValue;
            });
            }
            setAttendanceSettings(settings);
        } catch (error) {
            // Chỉ log error nếu không phải lỗi 401 (unauthorized)
            if (error?.response?.status !== 401) {
            console.error('Lỗi lấy cài đặt chấm công:', error);
            }
        }
    };

    // Lấy vị trí hiện tại
    const getCurrentLocation = () => {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const location = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    };
                    setUserLocation(location);
                    resolve(location);
                },
                (error) => {
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000
                }
            );
        });
    };

    // Kiểm tra geofencing
    const checkGeofencing = async (location) => {
        try {
            const token = localStorage.getItem('token');
            if (!token || !isAuthenticated) {
                return true; // Mặc định cho phép nếu chưa đăng nhập
            }
            const response = await api.post('/hrms/timesheets/check-geofencing', location);
            return response.data?.isWithinRadius ?? true;
        } catch (error) {
            // Không log error nếu là 401 (chưa đăng nhập)
            if (error?.response?.status !== 401) {
            console.error('Lỗi kiểm tra geofencing:', error);
            }
            return true; // Mặc định cho phép nếu có lỗi
        }
    };

    // Kiểm tra trạng thái check-in
    const checkCheckInStatus = async () => {
        try {
            const token = localStorage.getItem('token');
            const onAuth = window.location?.pathname?.startsWith('/auth');
            if (!token || !isAuthenticated || onAuth) {
                setCheckInStatus(false);
                return { isCheckedIn: false };
            }
            const response = await api.get('/hrms/timesheets/check-status');
            setCheckInStatus(response.data?.isCheckedIn || false);
            return response.data || { isCheckedIn: false };
        } catch (error) {
            // Không log error nếu là 401 (chưa đăng nhập)
            if (error?.response?.status !== 401) {
                console.error('Lỗi kiểm tra trạng thái check-in:', error);
            }
            setCheckInStatus(false);
            return { isCheckedIn: false };
        }
    };

    useEffect(() => {
        // Chỉ gọi API khi đã authenticated
        if (isAuthenticated) {
        fetchCurrentShift();
        fetchAttendanceSettings();
        checkCheckInStatus();
        }
    }, [isAuthenticated]);

    const value = {
        currentShift,
        checkInStatus,
        attendanceSettings,
        userLocation,
        setCurrentShift,
        setCheckInStatus,
        setUserLocation,
        fetchCurrentShift,
        fetchAttendanceSettings,
        getCurrentLocation,
        checkGeofencing,
        checkCheckInStatus
    };

    return (
        <AttendanceContext.Provider value={value}>
            {children}
        </AttendanceContext.Provider>
    );
};
