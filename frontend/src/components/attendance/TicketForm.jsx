import React, { useState } from 'react';
import Button from '../shared/UI/Button';
import Input from '../shared/UI/Input';

const TicketForm = ({ ticket, onSubmit, onCancel, users = [] }) => {
    const [formData, setFormData] = useState({
        title: ticket?.title || '',
        description: ticket?.description || '',
        classify: ticket?.classify || '',
        priority: ticket?.priority || 'medium',
        inContract: ticket?.inContract || false,
        ticketOwnerId: ticket?.ticketOwnerId || '',
        supporterId: ticket?.supporterId || '',
        expectedCompletionDate: ticket?.expectedCompletionDate || '',
        solutionText: ticket?.solutionText || '',
        customerComment: ticket?.customerComment || ''
    });

    const priorities = [
        { value: 'low', label: 'Thấp' },
        { value: 'medium', label: 'Trung bình' },
        { value: 'high', label: 'Cao' },
        { value: 'urgent', label: 'Khẩn cấp' }
    ];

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
                {ticket ? 'Chỉnh sửa ticket' : 'Tạo ticket mới'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tiêu đề ticket *
                    </label>
                    <Input
                        type="text"
                        value={formData.title}
                        onChange={(e) => handleChange('title', e.target.value)}
                        placeholder="Mô tả ngắn gọn về vấn đề"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Mô tả chi tiết *
                    </label>
                    <textarea
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows="4"
                        value={formData.description}
                        onChange={(e) => handleChange('description', e.target.value)}
                        placeholder="Mô tả chi tiết về vấn đề, các bước để tái hiện..."
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Phân loại
                        </label>
                        <Input
                            type="text"
                            value={formData.classify}
                            onChange={(e) => handleChange('classify', e.target.value)}
                            placeholder="Ví dụ: Bug, Feature, Support"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Mức độ ưu tiên
                        </label>
                        <select
                            value={formData.priority}
                            onChange={(e) => handleChange('priority', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {priorities.map(priority => (
                                <option key={priority.value} value={priority.value}>
                                    {priority.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex items-center">
                    <input
                        type="checkbox"
                        id="inContract"
                        checked={formData.inContract}
                        onChange={(e) => handleChange('inContract', e.target.checked)}
                        className="mr-2"
                    />
                    <label htmlFor="inContract" className="text-sm text-gray-700">
                        Trong phạm vi hợp đồng
                    </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Người báo cáo
                        </label>
                        <select
                            value={formData.ticketOwnerId}
                            onChange={(e) => handleChange('ticketOwnerId', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Chọn người báo cáo</option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Người xử lý
                        </label>
                        <select
                            value={formData.supporterId}
                            onChange={(e) => handleChange('supporterId', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Chọn người xử lý</option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ngày dự kiến hoàn thành
                    </label>
                    <Input
                        type="date"
                        value={formData.expectedCompletionDate}
                        onChange={(e) => handleChange('expectedCompletionDate', e.target.value)}
                    />
                </div>

                {ticket && (
                    <>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Giải pháp & Cơ sở lý luận
                            </label>
                            <textarea
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                rows="4"
                                value={formData.solutionText}
                                onChange={(e) => handleChange('solutionText', e.target.value)}
                                placeholder="Mô tả giải pháp đã áp dụng và lý do"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Bình luận/ý kiến của khách hàng
                            </label>
                            <textarea
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                rows="3"
                                value={formData.customerComment}
                                onChange={(e) => handleChange('customerComment', e.target.value)}
                                placeholder="Phản hồi từ khách hàng"
                            />
                        </div>
                    </>
                )}

                <div className="flex gap-4 pt-4">
                    <Button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md"
                    >
                        {ticket ? 'Cập nhật' : 'Tạo ticket'}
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

export default TicketForm;
