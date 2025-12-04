import React from 'react';

const Permissions = () => {
    const permissions = [
        { module: 'Tickets', admin: true, technician: true, employee: 'View Own' },
        { module: 'Tạo Ticket', admin: true, technician: true, employee: true },
        { module: 'Chỉnh sửa Ticket', admin: true, technician: true, employee: 'Own Only' },
        { module: 'Phân công Ticket', admin: true, technician: true, employee: false },
        { module: 'Đóng Ticket', admin: true, technician: true, employee: false },
        { module: 'Báo cáo & Thống kê', admin: true, technician: true, employee: false },
        { module: 'Xuất Excel', admin: true, technician: true, employee: false },
        { module: 'Master Data', admin: true, technician: false, employee: false },
        { module: 'IT Teams', admin: true, technician: 'View Only', employee: false },
        { module: 'Devices', admin: true, technician: 'View Only', employee: false },
        { module: 'Knowledge Base - Xem', admin: true, technician: true, employee: true },
        { module: 'Knowledge Base - Tạo/Sửa', admin: true, technician: true, employee: false },
        { module: 'Notifications', admin: true, technician: true, employee: true },
        { module: 'User Permissions', admin: true, technician: false, employee: false }
    ];

    const renderPermission = (value) => {
        if (value === true) return <span className="text-green-600 font-semibold">✓ Full</span>;
        if (value === false) return <span className="text-red-600">✗</span>;
        return <span className="text-blue-600 text-sm">{value}</span>;
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                    <span>🔐</span>
                    Phân Quyền
                </h1>
                <p className="text-gray-600 mt-1">Ma trận phân quyền IT Support theo vai trò</p>
            </div>

            {/* Permission Matrix */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gradient-to-r from-blue-600 to-indigo-600">
                            <tr>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">
                                    Chức năng
                                </th>
                                <th className="px-6 py-4 text-center text-sm font-semibold text-white uppercase tracking-wider">
                                    <div className="flex flex-col items-center">
                                        <span className="text-2xl mb-1">👑</span>
                                        <span>Admin</span>
                                    </div>
                                </th>
                                <th className="px-6 py-4 text-center text-sm font-semibold text-white uppercase tracking-wider">
                                    <div className="flex flex-col items-center">
                                        <span className="text-2xl mb-1">🔧</span>
                                        <span>Technician</span>
                                    </div>
                                </th>
                                <th className="px-6 py-4 text-center text-sm font-semibold text-white uppercase tracking-wider">
                                    <div className="flex flex-col items-center">
                                        <span className="text-2xl mb-1">👤</span>
                                        <span>Employee</span>
                                    </div>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {permissions.map((perm, index) => (
                                <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {perm.module}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                        {renderPermission(perm.admin)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                        {renderPermission(perm.technician)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                        {renderPermission(perm.employee)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Legend */}
            <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-3">Chú thích:</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="text-green-600 font-semibold">✓ Full</span>
                        <span className="text-gray-600">- Quyền đầy đủ</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-blue-600">View Only</span>
                        <span className="text-gray-600">- Chỉ xem</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-blue-600">Own Only</span>
                        <span className="text-gray-600">- Chỉ của mình</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-blue-600">View Own</span>
                        <span className="text-gray-600">- Chỉ xem của mình</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-red-600">✗</span>
                        <span className="text-gray-600">- Không có quyền</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Permissions;
