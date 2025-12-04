import React, { useState } from 'react';
import Button from '../shared/UI/Button';

const SelfServiceForm = ({ user, onUpdateProfile, onDownloadPayslip }) => {
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        address: user?.address || '',
        emergencyContact: user?.emergencyContact || '',
        emergencyPhone: user?.emergencyPhone || ''
    });

    const [isEditing, setIsEditing] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        onUpdateProfile(formData);
        setIsEditing(false);
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleDownloadPayslip = (month, year) => {
        onDownloadPayslip({ month, year });
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold">Thông tin cá nhân</h2>
                    <Button
                        onClick={() => setIsEditing(!isEditing)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
                    >
                        {isEditing ? 'Hủy chỉnh sửa' : 'Chỉnh sửa'}
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Họ và tên
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                disabled={!isEditing}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => handleChange('email', e.target.value)}
                                disabled={!isEditing}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Số điện thoại
                            </label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => handleChange('phone', e.target.value)}
                                disabled={!isEditing}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Địa chỉ liên hệ khẩn cấp
                            </label>
                            <input
                                type="text"
                                value={formData.emergencyContact}
                                onChange={(e) => handleChange('emergencyContact', e.target.value)}
                                disabled={!isEditing}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Địa chỉ
                        </label>
                        <textarea
                            value={formData.address}
                            onChange={(e) => handleChange('address', e.target.value)}
                            disabled={!isEditing}
                            rows="3"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Số điện thoại liên hệ khẩn cấp
                        </label>
                        <input
                            type="tel"
                            value={formData.emergencyPhone}
                            onChange={(e) => handleChange('emergencyPhone', e.target.value)}
                            disabled={!isEditing}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                        />
                    </div>

                    {isEditing && (
                        <div className="flex gap-4 pt-4">
                            <Button
                                type="submit"
                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-md"
                            >
                                Lưu thay đổi
                            </Button>
                        </div>
                    )}
                </form>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Tải phiếu lương</h3>

                <div className="grid grid-cols-3 gap-4">
                    {Array.from({ length: 12 }, (_, i) => {
                        const month = i + 1;
                        const year = new Date().getFullYear();
                        return (
                            <Button
                                key={month}
                                onClick={() => handleDownloadPayslip(month, year)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
                            >
                                Tháng {month}/{year}
                            </Button>
                        );
                    })}
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Thông tin công việc</h3>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Mã nhân viên</label>
                        <p className="text-sm text-gray-900">{user?.employeeCode || 'Chưa có'}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Phòng ban</label>
                        <p className="text-sm text-gray-900">{user?.department?.name || 'Chưa phân công'}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Chức vụ</label>
                        <p className="text-sm text-gray-900">{user?.position || 'Chưa có'}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày vào làm</label>
                        <p className="text-sm text-gray-900">
                            {user?.hireDate ? new Date(user.hireDate).toLocaleDateString('vi-VN') : 'Chưa có'}
                        </p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Lương cơ bản</label>
                        <p className="text-sm text-gray-900">
                            {user?.baseSalary ? `${user.baseSalary.toLocaleString()} VNĐ` : 'Chưa có'}
                        </p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tài khoản ngân hàng</label>
                        <p className="text-sm text-gray-900">{user?.bankAccount || 'Chưa có'}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SelfServiceForm;
