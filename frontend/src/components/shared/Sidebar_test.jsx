import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = () => {
    const location = useLocation();
    const { user } = useAuth();

    const userRoles = Array.isArray(user?.role) ? user.role : [user?.role];

    // Debug log
    console.log('🔍 Sidebar Debug:', {
        user: user?.name,
        userRoles,
        hasHrRole: userRoles.includes('hr'),
        hasAdminRole: userRoles.includes('admin')
    });

    const isActive = (path) => {
        return location.pathname === path || location.pathname.startsWith(path + '/');
    };

    const menuItems = [
        {
            title: 'Dashboard',
            path: '/',
            icon: '📊',
            roles: ['admin', 'accountant', 'project_manager', 'viewer', 'partner', 'hr', 'manager', 'employee']
        },
        {
            title: 'Giao dịch',
            path: '/transactions',
            icon: '💰',
            roles: ['admin', 'accountant', 'project_manager', 'viewer', 'partner']
        },
        {
            title: 'Dự án',
            path: '/projects',
            icon: '📁',
            roles: ['admin', 'accountant', 'project_manager', 'viewer', 'partner']
        },
        {
            title: 'Import',
            path: '/import',
            icon: '📥',
            roles: ['admin', 'accountant']
        },
        {
            title: 'Báo cáo',
            path: '/reports',
            icon: '📈',
            roles: ['admin', 'accountant', 'project_manager', 'viewer', 'partner']
        },
        {
            title: 'Người dùng',
            path: '/users',
            icon: '👥',
            roles: ['admin']
        },
        {
            title: 'Audit Logs',
            path: '/audit-logs',
            icon: '📋',
            roles: ['admin', 'accountant']
        }
    ];

    const attendanceMenuItems = [
        {
            title: 'Chấm công',
            path: '/hrms/attendance',
            icon: '⏰',
            roles: ['admin', 'hr', 'manager', 'employee']
        },
        {
            title: 'Ca làm việc',
            path: '/hrms/shifts',
            icon: '🕐',
            roles: ['admin', 'hr', 'manager']
        },
        {
            title: 'Nghỉ phép',
            path: '/hrms/leaves',
            icon: '🏖️',
            roles: ['admin', 'hr', 'manager', 'employee']
        }
    ];

    const hasAccess = (roles) => {
        return roles.some(role => userRoles.includes(role));
    };

    const filteredMenuItems = menuItems.filter(item => hasAccess(item.roles));
    const filteredAttendanceItems = attendanceMenuItems.filter(item => hasAccess(item.roles));

    // Debug attendance menu
    console.log('🔍 Attendance Menu Debug:', {
        attendanceMenuItems,
        filteredAttendanceItems,
        filteredAttendanceItemsLength: filteredAttendanceItems.length
    });

    return (
        <div className="bg-gray-800 text-white w-64 min-h-screen p-4">
            <div className="mb-8">
                <h1 className="text-xl font-bold">HTN Solutions</h1>
                <p className="text-gray-400 text-sm">Hệ thống quản lý</p>
            </div>

            <nav className="space-y-2">
                {/* Transaction Module */}
                {filteredMenuItems.length > 0 && (
                    <>
                        <div className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                            Quản lý giao dịch
                        </div>
                        {filteredMenuItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${isActive(item.path)
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                    }`}
                            >
                                <span className="text-lg">{item.icon}</span>
                                <span>{item.title}</span>
                            </Link>
                        ))}
                    </>
                )}

                {/* Attendance Module - FORCE SHOW FOR TESTING */}
                <div className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2 mt-6">
                    Chấm công & Nhân sự
                </div>
                {attendanceMenuItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${isActive(item.path)
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                            }`}
                    >
                        <span className="text-lg">{item.icon}</span>
                        <span>{item.title}</span>
                    </Link>
                ))}
            </nav>

            {/* User Info */}
            <div className="absolute bottom-4 left-4 right-4">
                <div className="bg-gray-700 rounded-lg p-3">
                    <div className="text-sm font-medium text-white">
                        {user?.name || 'Người dùng'}
                    </div>
                    <div className="text-xs text-gray-400">
                        {Array.isArray(user?.role) ? user.role.join(', ') : user?.role || 'viewer'}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
















