import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = () => {
    const location = useLocation();
    const { user } = useAuth();
    const [expandedGroups, setExpandedGroups] = useState({
        transactions: true,
        hrms: true,
        'it-support': true
    });

    const userRoles = Array.isArray(user?.role) ? user.role : [user?.role];

    const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

    const toggleGroup = (groupName) => {
        setExpandedGroups(prev => ({
            ...prev,
            [groupName]: !prev[groupName]
        }));
    };

    const menuItems = [
        { title: 'Dashboard', path: '/', icon: '📊', roles: ['admin', 'accountant', 'project_manager', 'viewer', 'partner', 'hr', 'manager', 'employee'] },
        { title: 'Giao dịch', path: '/transactions', icon: '💰', roles: ['admin', 'accountant', 'project_manager', 'viewer', 'partner'] },
        { title: 'Dự án', path: '/projects', icon: '📁', roles: ['admin', 'accountant', 'project_manager', 'viewer', 'partner'] },
        { title: 'Import', path: '/import', icon: '📥', roles: ['admin', 'accountant'] },
        { title: 'Báo cáo', path: '/reports', icon: '📈', roles: ['admin', 'accountant', 'project_manager', 'viewer', 'partner'] },
        { title: 'Người dùng', path: '/users', icon: '👥', roles: ['admin'] },
        { title: 'Audit Logs', path: '/audit-logs', icon: '📋', roles: ['admin', 'accountant'] }
    ];

    const hrmsMenuItems = [
        // 1. Quản lý hồ sơ nhân viên
        { title: 'Nhân viên', path: '/hrms/employees', icon: '👥', roles: ['admin', 'hr'] },
        // 2. Quản lý hợp đồng lao động
        { title: 'Hợp đồng', path: '/hrms/contracts', icon: '📄', roles: ['admin', 'hr', 'manager'] },
        // 3. Chấm công & thời gian làm việc
        { title: 'Chấm công & Ca làm', path: '/hrms/attendance', icon: '⏰', roles: ['admin', 'hr', 'manager', 'employee'] },
        // 3.1. Phê duyệt yêu cầu
        { title: 'Phê duyệt yêu cầu', path: '/hrms/approvals', icon: '✅', roles: ['admin', 'hr', 'manager'] },
        // 4. Quản lý nghỉ phép
        { title: 'Nghỉ phép', path: '/hrms/leaves', icon: '🏖️', roles: ['admin', 'hr', 'manager', 'employee'] },
        // 5. Quản lý lương
        { title: 'Lương', path: '/hrms/payroll', icon: '💰', roles: ['admin', 'hr', 'accountant'] },
        // 6. Quản lý kỷ luật & khen thưởng
        { title: 'Kỷ luật & Khen thưởng', path: '/hrms/disciplinary-actions', icon: '⚖️', roles: ['admin', 'hr', 'manager'] },
        // 9. Quản lý nộp bảo hiểm
        { title: 'Bảo hiểm', path: '/hrms/insurance', icon: '🩺', roles: ['admin', 'hr', 'manager'] },
        // 10. Quản lý phân quyền nhân sự
        { title: 'Phân quyền HR', path: '/hrms/permissions', icon: '🔐', roles: ['admin', 'hr'] },
        // 11. Báo cáo nhân sự
        { title: 'Báo cáo nhân sự', path: '/hrms/analytics', icon: '📊', roles: ['admin', 'hr', 'manager', 'accountant'] }
    ];

    const itSupportMenuItems = [
        { title: 'Tickets', path: '/it-support/tickets', icon: '🎫', roles: ['admin', 'hr', 'manager', 'employee', 'technician'] },
        { title: 'Báo cáo & Thống kê', path: '/it-support/reports', icon: '📊', roles: ['admin', 'hr', 'manager', 'technician'] },
        { title: 'Master Data', path: '/it-support/master-data', icon: '📋', roles: ['admin', 'technician'] },
        { title: 'Knowledge Base', path: '/it-support/knowledge-base', icon: '📚', roles: ['admin', 'hr', 'manager', 'employee', 'technician'] },
        { title: 'Phân quyền', path: '/it-support/permissions', icon: '🔐', roles: ['admin'] },
        { title: 'Thông báo', path: '/it-support/notifications', icon: '🔔', roles: ['admin', 'hr', 'manager', 'employee', 'technician'] }
    ];

    const hasAccess = (roles) => roles.some(role => userRoles.includes(role));

    const filteredMenuItems = menuItems.filter(item => hasAccess(item.roles));
    const filteredHrmsItems = hrmsMenuItems.filter(item => hasAccess(item.roles));
    const filteredItSupportItems = itSupportMenuItems.filter(item => hasAccess(item.roles));

    return (
        <div className="bg-gray-800 text-white w-64 min-h-screen p-4 flex flex-col">
            <div className="mb-8">
                <h1 className="text-xl font-bold">HTN Solutions</h1>
                <p className="text-gray-400 text-sm">Hệ thống quản lý</p>
            </div>
            <nav className="space-y-2 overflow-y-auto pr-2 flex-1">
                {filteredMenuItems.length > 0 && (
                    <>
                        <div
                            className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2 cursor-pointer hover:text-white flex items-center justify-between"
                            onClick={() => toggleGroup('transactions')}
                        >
                            <span>Quản lý giao dịch</span>
                            <span className="text-lg">{expandedGroups.transactions ? '▼' : '▶'}</span>
                        </div>
                        {expandedGroups.transactions && filteredMenuItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ml-2 ${isActive(item.path)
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

                {filteredHrmsItems.length > 0 && (
                    <>
                        <div
                            className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2 mt-6 cursor-pointer hover:text-white flex items-center justify-between"
                            onClick={() => toggleGroup('hrms')}
                        >
                            <span>Nhân sự &amp; Chấm công</span>
                            <span className="text-lg">{expandedGroups.hrms ? '▼' : '▶'}</span>
                        </div>
                        {expandedGroups.hrms && filteredHrmsItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ml-2 ${isActive(item.path)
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

                {filteredItSupportItems.length > 0 && (
                    <>
                        <div
                            className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2 mt-6 cursor-pointer hover:text-white flex items-center justify-between"
                            onClick={() => toggleGroup('it-support')}
                        >
                            <span>IT Support</span>
                            <span className="text-lg">{expandedGroups['it-support'] ? '▼' : '▶'}</span>
                        </div>
                        {expandedGroups['it-support'] && filteredItSupportItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ml-2 ${isActive(item.path)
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
            </nav>
        </div>
    );
};

export default Sidebar;
