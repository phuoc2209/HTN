import React, { useState, useEffect } from 'react';
import Button from '../shared/UI/Button';
import Modal from '../shared/UI/Modal';
import Input from '../shared/UI/Input';
import Select from '../shared/UI/Select';
import DataTable from '../shared/DataTable';
import { apiFetch } from '../../lib/api';
import { formatDate, getLeaveTypeText } from '../../lib/utils';

const LeaveRequestForm = ({ request, onSave, onCancel, isOpen }) => {
    const [formData, setFormData] = useState({
        type: '',
        startDate: '',
        endDate: '',
        reason: '',
        attachmentUrl: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const leaveTypes = [
        { value: 'annual', label: 'Nghỉ phép năm' },
        { value: 'sick', label: 'Nghỉ ốm' },
        { value: 'personal', label: 'Nghỉ cá nhân' },
        { value: 'maternity', label: 'Nghỉ thai sản' },
        { value: 'paternity', label: 'Nghỉ thai sản (nam)' },
        { value: 'unpaid', label: 'Nghỉ không lương' }
    ];

    useEffect(() => {
        if (request) {
            setFormData({
                type: request.type || '',
                startDate: request.startDate || '',
                endDate: request.endDate || '',
                reason: request.reason || '',
                attachmentUrl: request.attachmentUrl || ''
            });
        } else {
            setFormData({
                type: '',
                startDate: '',
                endDate: '',
                reason: '',
                attachmentUrl: ''
            });
        }
        setErrors({});
    }, [request, isOpen]);

    const handleInputChange = (e) => {
        if (!e || !e.target) return;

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

    const handleSelectChange = (name) => (value) => {
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error when user selects
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.type) {
            newErrors.type = 'Loại nghỉ phép không được để trống';
        }

        if (!formData.startDate) {
            newErrors.startDate = 'Ngày bắt đầu không được để trống';
        }

        if (!formData.endDate) {
            newErrors.endDate = 'Ngày kết thúc không được để trống';
        }

        if (formData.startDate && formData.endDate) {
            const startDate = new Date(formData.startDate);
            const endDate = new Date(formData.endDate);

            if (endDate < startDate) {
                newErrors.endDate = 'Ngày kết thúc phải sau ngày bắt đầu';
            }

            // Check if dates are in the past
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (startDate < today) {
                newErrors.startDate = 'Ngày bắt đầu không được trong quá khứ';
            }
        }

        if (!formData.reason.trim()) {
            newErrors.reason = 'Lý do không được để trống';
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
            await onSave(formData);
        } catch (error) {
            console.error('Error saving leave request:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateDays = () => {
        if (formData.startDate && formData.endDate) {
            const startDate = new Date(formData.startDate);
            const endDate = new Date(formData.endDate);
            const diffTime = Math.abs(endDate - startDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            return diffDays;
        }
        return 0;
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onCancel}
            title="Tạo yêu cầu nghỉ phép"
        >
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại nghỉ phép *
                    </label>
                    <Select
                        name="type"
                        value={formData.type}
                        onChange={handleSelectChange('type')}
                        options={[
                            { value: '', label: 'Chọn loại nghỉ phép' },
                            ...leaveTypes
                        ]}
                        error={errors.type}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Ngày bắt đầu *
                        </label>
                        <Input
                            type="date"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleInputChange}
                            error={errors.startDate}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Ngày kết thúc *
                        </label>
                        <Input
                            type="date"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleInputChange}
                            error={errors.endDate}
                        />
                    </div>
                </div>

                {calculateDays() > 0 && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                        <p className="text-sm text-blue-800">
                            Số ngày nghỉ: <span className="font-medium">{calculateDays()} ngày</span>
                        </p>
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Lý do *
                    </label>
                    <textarea
                        name="reason"
                        value={formData.reason}
                        onChange={handleInputChange}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Mô tả chi tiết lý do nghỉ phép..."
                        error={errors.reason}
                    />
                    {errors.reason && (
                        <p className="text-red-500 text-sm mt-1">{errors.reason}</p>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tệp đính kèm (tùy chọn)
                    </label>
                    <Input
                        type="url"
                        name="attachmentUrl"
                        value={formData.attachmentUrl}
                        onChange={handleInputChange}
                        placeholder="URL tệp đính kèm (giấy tờ y tế, giấy tờ khác...)"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        Có thể đính kèm giấy tờ y tế, giấy tờ khác để hỗ trợ yêu cầu
                    </p>
                </div>

                <div className="flex space-x-3 pt-4">
                    <Button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        {loading ? 'Đang gửi...' : 'Gửi yêu cầu'}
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

const LeaveRequestManager = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const response = await apiFetch('/hrms/leaves/requests');
            const data = response.data || response;
            setRequests(Array.isArray(data) ? data : (data.data || []));
        } catch (error) {
            setError('Có lỗi xảy ra khi tải danh sách yêu cầu nghỉ phép');
            console.error('Error fetching leave requests:', error);
            setRequests([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateRequest = () => {
        setShowForm(true);
    };

    const handleSaveRequest = async (requestData) => {
        try {
            await apiFetch('/hrms/leaves/requests', {
                method: 'POST',
                body: JSON.stringify(requestData)
            });
            setShowForm(false);
            fetchRequests();
        } catch (error) {
            throw error;
        }
    };

    const handleApproveRequest = async (requestId) => {
        if (window.confirm('Bạn có chắc chắn muốn phê duyệt yêu cầu này?')) {
            try {
                await apiFetch(`/hrms/leaves/requests/${requestId}/approve`, {
                    method: 'POST'
                });
                fetchRequests();
            } catch (error) {
                setError('Có lỗi xảy ra khi phê duyệt yêu cầu');
                console.error('Error approving request:', error);
            }
        }
    };

    const handleRejectRequest = async (requestId) => {
        const reason = window.prompt('Nhập lý do từ chối:');
        if (reason) {
            try {
                await apiFetch(`/hrms/leaves/requests/${requestId}/reject`, {
                    method: 'POST',
                    body: JSON.stringify({ reason })
                });
                fetchRequests();
            } catch (error) {
                setError('Có lỗi xảy ra khi từ chối yêu cầu');
                console.error('Error rejecting request:', error);
            }
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'approved':
                return 'bg-green-100 text-green-800';
            case 'rejected':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'pending':
                return 'Chờ duyệt';
            case 'approved':
                return 'Đã duyệt';
            case 'rejected':
                return 'Từ chối';
            default:
                return status;
        }
    };

    const filteredRequests = requests.filter(request => {
        if (filter === 'all') return true;
        return request.status === filter;
    });

    const columns = [
        {
            key: 'type',
            title: 'Loại nghỉ',
            render: (value) => <span className="font-medium">{getLeaveTypeText(value)}</span>
        },
        {
            key: 'startDate',
            title: 'Ngày bắt đầu',
            render: (value) => <span className="text-gray-600">{formatDate(value)}</span>
        },
        {
            key: 'endDate',
            title: 'Ngày kết thúc',
            render: (value) => <span className="text-gray-600">{formatDate(value)}</span>
        },
        {
            key: 'daysRequested',
            title: 'Số ngày',
            render: (value) => <span className="text-blue-600 font-medium">{value || 0}</span>
        },
        {
            key: 'status',
            title: 'Trạng thái',
            render: (value) => (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(value)}`}>
                    {getStatusText(value)}
                </span>
            )
        },
        {
            key: 'reason',
            title: 'Lý do',
            render: (value) => (
                <span className="text-gray-600 text-sm" title={value}>
                    {value.length > 50 ? `${value.substring(0, 50)}...` : value}
                </span>
            )
        },
        {
            key: 'actions',
            title: 'Thao tác',
            render: (value, record) => (
                <div className="flex space-x-2">
                    {record.status === 'pending' && (
                        <>
                            <Button
                                onClick={() => handleApproveRequest(record.id)}
                                size="sm"
                                className="text-green-600 hover:text-green-700"
                                variant="outline"
                            >
                                Duyệt
                            </Button>
                            <Button
                                onClick={() => handleRejectRequest(record.id)}
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                                variant="outline"
                            >
                                Từ chối
                            </Button>
                        </>
                    )}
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
                <h2 className="text-2xl font-bold text-gray-800">Quản lý nghỉ phép</h2>
                <Button
                    onClick={handleCreateRequest}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                    Tạo yêu cầu nghỉ phép
                </Button>
            </div>

            {error && (
                <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                </div>
            )}

            <div className="flex space-x-4">
                <Button
                    onClick={() => setFilter('all')}
                    variant={filter === 'all' ? 'solid' : 'outline'}
                    className={filter === 'all' ? 'bg-blue-600 text-white' : ''}
                >
                    Tất cả
                </Button>
                <Button
                    onClick={() => setFilter('pending')}
                    variant={filter === 'pending' ? 'solid' : 'outline'}
                    className={filter === 'pending' ? 'bg-yellow-600 text-white' : ''}
                >
                    Chờ duyệt
                </Button>
                <Button
                    onClick={() => setFilter('approved')}
                    variant={filter === 'approved' ? 'solid' : 'outline'}
                    className={filter === 'approved' ? 'bg-green-600 text-white' : ''}
                >
                    Đã duyệt
                </Button>
                <Button
                    onClick={() => setFilter('rejected')}
                    variant={filter === 'rejected' ? 'solid' : 'outline'}
                    className={filter === 'rejected' ? 'bg-red-600 text-white' : ''}
                >
                    Từ chối
                </Button>
            </div>

            <DataTable
                data={filteredRequests}
                columns={columns}
                emptyMessage="Chưa có yêu cầu nghỉ phép nào"
            />

            <LeaveRequestForm
                onSave={handleSaveRequest}
                onCancel={() => setShowForm(false)}
                isOpen={showForm}
            />
        </div>
    );
};

export default LeaveRequestManager;
