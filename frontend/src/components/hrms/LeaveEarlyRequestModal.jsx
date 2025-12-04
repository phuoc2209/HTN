import React, { useState } from 'react';
import { api } from '../../lib/api';

const LeaveEarlyRequestModal = ({ isOpen, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        request_date: '',
        request_type: 'late_arrival',
        planned_time: '',
        reason: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.request_date || !formData.planned_time || !formData.reason) {
            alert('Vui lòng điền đầy đủ thông tin!');
            return;
        }

        try {
            setLoading(true);
            await api.post('/hrms/leave-early-requests', formData);
            alert('Gửi yêu cầu thành công!');
            setFormData({
                request_date: '',
                request_type: 'late_arrival',
                planned_time: '',
                reason: ''
            });
            onSuccess?.();
            onClose();
        } catch (error) {
            console.error('Error creating request:', error);
            alert(error.response?.data?.message || 'Lỗi gửi yêu cầu!');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-t-2xl">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">Xin đi muộn / về sớm</h2>
                        <button
                            onClick={onClose}
                            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Request Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Loại yêu cầu <span className="text-red-500">*</span>
                        </label>
                        <select
                            name="request_type"
                            value={formData.request_type}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        >
                            <option value="late_arrival">🕐 Đi muộn</option>
                            <option value="early_departure">🏃 Về sớm</option>
                        </select>
                    </div>

                    {/* Request Date */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Ngày <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="date"
                            name="request_date"
                            value={formData.request_date}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>

                    {/* Planned Time */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            {formData.request_type === 'late_arrival' ? 'Giờ đến dự kiến' : 'Giờ về dự kiến'} <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="time"
                            name="planned_time"
                            value={formData.planned_time}
                            onChange={handleChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>

                    {/* Reason */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Lý do <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            name="reason"
                            value={formData.reason}
                            onChange={handleChange}
                            rows={4}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                            placeholder="Nhập lý do..."
                            required
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                            disabled={loading}
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
                            disabled={loading}
                        >
                            {loading ? 'Đang gửi...' : 'Gửi yêu cầu'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LeaveEarlyRequestModal;
