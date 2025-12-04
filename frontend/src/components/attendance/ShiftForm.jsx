import React, { useState } from 'react';
import Button from '../shared/UI/Button';
import Input from '../shared/UI/Input';
import Select from '../shared/UI/Select';

const ShiftForm = ({ shift, onSubmit, onCancel, departments = [] }) => {
    const [formData, setFormData] = useState({
        name: shift?.name || '',
        startTime: shift?.startTime || '08:00',
        endTime: shift?.endTime || '17:00',
        gracePeriod: shift?.gracePeriod || 15,
        description: shift?.description || '',
        departmentId: shift?.departmentId || '',
        isActive: shift?.isActive !== undefined ? shift.isActive : true
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">
                {shift ? 'Chỉnh sửa ca làm việc' : 'Tạo ca làm việc mới'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tên ca làm việc *
                    </label>
                    <Input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="Ví dụ: Ca sáng, Ca chiều"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Giờ bắt đầu *
                        </label>
                        <Input
                            type="time"
                            value={formData.startTime}
                            onChange={(e) => handleChange('startTime', e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Giờ kết thúc *
                        </label>
                        <Input
                            type="time"
                            value={formData.endTime}
                            onChange={(e) => handleChange('endTime', e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Thời gian gia hạn (phút)
                    </label>
                    <Input
                        type="number"
                        min="0"
                        max="60"
                        value={formData.gracePeriod}
                        onChange={(e) => handleChange('gracePeriod', parseInt(e.target.value))}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phòng ban
                    </label>
                    <Select
                        value={formData.departmentId}
                        onChange={(e) => handleChange('departmentId', e.target.value)}
                    >
                        <option value="">Chọn phòng ban</option>
                        {Array.isArray(departments) && departments.map(dept => (
                            <option key={dept.id} value={dept.id}>
                                {dept.name}
                            </option>
                        ))}
                    </Select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mô tả
                    </label>
                    <textarea
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows="3"
                        value={formData.description}
                        onChange={(e) => handleChange('description', e.target.value)}
                        placeholder="Mô tả về ca làm việc"
                    />
                </div>

                <div className="flex items-center">
                    <input
                        type="checkbox"
                        id="isActive"
                        checked={formData.isActive}
                        onChange={(e) => handleChange('isActive', e.target.checked)}
                        className="mr-2"
                    />
                    <label htmlFor="isActive" className="text-sm text-gray-700">
                        Ca làm việc đang hoạt động
                    </label>
                </div>

                <div className="flex gap-4 pt-4">
                    <Button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md"
                    >
                        {shift ? 'Cập nhật' : 'Tạo mới'}
                    </Button>
                    <Button
                        type="button"
                        onClick={onCancel}
                        className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-md"
                    >
                        Hủy
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default ShiftForm;
