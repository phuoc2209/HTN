import React, { useState, useEffect } from 'react';
import Button from '../shared/UI/Button';
import Modal from '../shared/UI/Modal';
import Input from '../shared/UI/Input';
import Select from '../shared/UI/Select';
import DataTable from '../shared/DataTable';
import { apiFetch } from '../../lib/api';
import { formatDate, formatDateTime } from '../../lib/utils';

const ShiftForm = ({ shift, onSave, onCancel, isOpen }) => {
    const [formData, setFormData] = useState({
        name: '',
        startTime: '',
        endTime: '',
        gracePeriod: 15,
        description: '',
        departmentId: ''
    });
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (shift) {
            setFormData({
                name: shift.name || '',
                startTime: shift.startTime || '',
                endTime: shift.endTime || '',
                gracePeriod: shift.gracePeriod || 15,
                description: shift.description || '',
                departmentId: shift.departmentId || ''
            });
        } else {
            setFormData({
                name: '',
                startTime: '',
                endTime: '',
                gracePeriod: 15,
                description: '',
                departmentId: ''
            });
        }
        setErrors({});
    }, [shift, isOpen]);

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            const response = await apiFetch('/departments');
            setDepartments(response.data.data || []);
        } catch (error) {
            console.error('Error fetching departments:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Tên ca không được để trống';
        }

        if (!formData.startTime) {
            newErrors.startTime = 'Giờ bắt đầu không được để trống';
        }

        if (!formData.endTime) {
            newErrors.endTime = 'Giờ kết thúc không được để trống';
        }

        if (formData.startTime && formData.endTime) {
            const startTime = new Date(`2000-01-01T${formData.startTime}`);
            const endTime = new Date(`2000-01-01T${formData.endTime}`);

            if (endTime <= startTime) {
                newErrors.endTime = 'Giờ kết thúc phải sau giờ bắt đầu';
            }
        }

        if (formData.gracePeriod < 0 || formData.gracePeriod > 60) {
            newErrors.gracePeriod = 'Thời gian gia hạn phải từ 0-60 phút';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const payload = {
                ...formData,
                gracePeriod: parseInt(formData.gracePeriod)
            };

            await onSave(payload);
        } catch (error) {
            console.error('Error saving shift:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onCancel}
            title={shift ? 'Chỉnh sửa ca làm việc' : 'Tạo ca làm việc mới'}
        >
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tên ca làm việc *
                    </label>
                    <Input
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Ví dụ: Ca sáng, Ca chiều..."
                        error={errors.name}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Giờ bắt đầu *
                        </label>
                        <Input
                            type="time"
                            name="startTime"
                            value={formData.startTime}
                            onChange={handleInputChange}
                            error={errors.startTime}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Giờ kết thúc *
                        </label>
                        <Input
                            type="time"
                            name="endTime"
                            value={formData.endTime}
                            onChange={handleInputChange}
                            error={errors.endTime}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Thời gian gia hạn (phút)
                    </label>
                    <Input
                        type="number"
                        name="gracePeriod"
                        value={formData.gracePeriod}
                        onChange={handleInputChange}
                        min="0"
                        max="60"
                        error={errors.gracePeriod}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        Thời gian cho phép đi muộn hoặc về sớm mà không bị tính là vi phạm
                    </p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phòng ban
                    </label>
                    <Select
                        name="departmentId"
                        value={formData.departmentId}
                        onChange={handleInputChange}
                        options={[
                            { value: '', label: 'Tất cả phòng ban' },
                            ...departments.map(dept => ({
                                value: dept.id,
                                label: dept.name
                            }))
                        ]}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mô tả
                    </label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Mô tả chi tiết về ca làm việc..."
                    />
                </div>

                <div className="flex space-x-3 pt-4">
                    <Button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        {loading ? 'Đang lưu...' : (shift ? 'Cập nhật' : 'Tạo mới')}
                    </Button>
                    <Button
                        type="button"
                        onClick={onCancel}
                        variant="outline"
                        className="flex-1"
                    >
                        Hủy
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

const ShiftManager = () => {
    const [shifts, setShifts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingShift, setEditingShift] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchShifts();
    }, []);

    const fetchShifts = async () => {
        try {
            setLoading(true);
            const response = await apiFetch('/hrms/shifts');
            setShifts(response.data.data || []);
        } catch (error) {
            setError('Có lỗi xảy ra khi tải danh sách ca làm việc');
            console.error('Error fetching shifts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateShift = () => {
        setEditingShift(null);
        setShowForm(true);
    };

    const handleEditShift = (shift) => {
        setEditingShift(shift);
        setShowForm(true);
    };

    const handleSaveShift = async (shiftData) => {
        try {
            if (editingShift) {
                await apiFetch(`/hrms/shifts/${editingShift.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(shiftData)
                });
            } else {
                await apiFetch('/hrms/shifts', {
                    method: 'POST',
                    body: JSON.stringify(shiftData)
                });
            }

            setShowForm(false);
            setEditingShift(null);
            fetchShifts();
        } catch (error) {
            throw error;
        }
    };

    const handleDeleteShift = async (shiftId) => {
        if (window.confirm('Bạn có chắc chắn muốn xóa ca làm việc này?')) {
            try {
                await apiFetch(`/hrms/shifts/${shiftId}`, {
                    method: 'DELETE'
                });
                fetchShifts();
            } catch (error) {
                setError('Có lỗi xảy ra khi xóa ca làm việc');
                console.error('Error deleting shift:', error);
            }
        }
    };

    const columns = [
        {
            key: 'name',
            title: 'Tên ca',
            render: (value) => <span className="font-medium">{value}</span>
        },
        {
            key: 'startTime',
            title: 'Giờ bắt đầu',
            render: (value) => <span className="text-green-600">{value}</span>
        },
        {
            key: 'endTime',
            title: 'Giờ kết thúc',
            render: (value) => <span className="text-red-600">{value}</span>
        },
        {
            key: 'gracePeriod',
            title: 'Gia hạn (phút)',
            render: (value) => <span className="text-gray-600">{value}</span>
        },
        {
            key: 'department',
            title: 'Phòng ban',
            render: (value, record) => (
                <span className="text-gray-600">
                    {record.department?.name || 'Tất cả'}
                </span>
            )
        },
        {
            key: 'actions',
            title: 'Thao tác',
            render: (value, record) => (
                <div className="flex space-x-2">
                    <Button
                        onClick={() => handleEditShift(record)}
                        size="sm"
                        variant="outline"
                        className="text-blue-600 hover:text-blue-700"
                    >
                        Sửa
                    </Button>
                    <Button
                        onClick={() => handleDeleteShift(record.id)}
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700"
                    >
                        Xóa
                    </Button>
                </div>
            )
        }
    ];

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Quản lý ca làm việc</h2>
                <Button
                    onClick={handleCreateShift}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                    Tạo ca mới
                </Button>
            </div>

            {error && (
                <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                </div>
            )}

            <DataTable
                data={shifts}
                columns={columns}
                emptyMessage="Chưa có ca làm việc nào"
            />

            <ShiftForm
                shift={editingShift}
                onSave={handleSaveShift}
                onCancel={() => {
                    setShowForm(false);
                    setEditingShift(null);
                }}
                isOpen={showForm}
            />
        </div>
    );
};

export default ShiftManager;
