import React, { useState } from 'react';
import Button from '../shared/UI/Button';
import Input from '../shared/UI/Input';

const TicketDetail = ({ ticket, logs = [], onAddLog, onUpdateStatus, onAssign, users = [] }) => {
    const [newLog, setNewLog] = useState('');
    const [showAddLog, setShowAddLog] = useState(false);

    const handleAddLog = () => {
        if (newLog.trim()) {
            onAddLog(ticket.id, newLog);
            setNewLog('');
            setShowAddLog(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'new': return 'bg-blue-100 text-blue-800';
            case 'in_progress': return 'bg-yellow-100 text-yellow-800';
            case 'pending': return 'bg-orange-100 text-orange-800';
            case 'completed': return 'bg-green-100 text-green-800';
            case 'closed': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'new': return 'Mới';
            case 'in_progress': return 'Đang xử lý';
            case 'pending': return 'Chờ';
            case 'completed': return 'Hoàn thành';
            case 'closed': return 'Đóng';
            default: return status;
        }
    };

    if (!ticket) {
        return (
            <div className="bg-white rounded-lg shadow-md p-6">
                <p className="text-gray-500 text-center">Chọn một ticket để xem chi tiết</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-xl font-semibold">{ticket.title}</h2>
                        <p className="text-sm text-gray-500">#{ticket.ticketCode}</p>
                    </div>
                    <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(ticket.status)}`}>
                        {getStatusLabel(ticket.status)}
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Phân loại</label>
                        <p className="text-sm text-gray-900">{ticket.classify || 'Chưa phân loại'}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Mức độ ưu tiên</label>
                        <p className="text-sm text-gray-900 capitalize">{ticket.priority}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Người báo cáo</label>
                        <p className="text-sm text-gray-900">{ticket.owner?.name || 'Không xác định'}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Người xử lý</label>
                        <p className="text-sm text-gray-900">{ticket.supporter?.name || 'Chưa phân công'}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày tạo</label>
                        <p className="text-sm text-gray-900">
                            {new Date(ticket.createdDate).toLocaleDateString('vi-VN')}
                        </p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Ngày dự kiến hoàn thành</label>
                        <p className="text-sm text-gray-900">
                            {ticket.expectedCompletionDate ?
                                new Date(ticket.expectedCompletionDate).toLocaleDateString('vi-VN') :
                                'Chưa xác định'
                            }
                        </p>
                    </div>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Mô tả</label>
                    <div className="bg-gray-50 p-3 rounded-md">
                        <p className="text-sm text-gray-900 whitespace-pre-wrap">
                            {ticket.description}
                        </p>
                    </div>
                </div>

                {ticket.solutionText && (
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Giải pháp & Cơ sở lý luận</label>
                        <div className="bg-blue-50 p-3 rounded-md">
                            <p className="text-sm text-gray-900 whitespace-pre-wrap">
                                {ticket.solutionText}
                            </p>
                        </div>
                    </div>
                )}

                {ticket.customerComment && (
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Bình luận khách hàng</label>
                        <div className="bg-green-50 p-3 rounded-md">
                            <p className="text-sm text-gray-900 whitespace-pre-wrap">
                                {ticket.customerComment}
                            </p>
                        </div>
                    </div>
                )}

                <div className="flex gap-2">
                    <Button
                        onClick={() => setShowAddLog(!showAddLog)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
                    >
                        Thêm nhật ký
                    </Button>
                    <Button
                        onClick={() => onUpdateStatus(ticket.id, 'in_progress')}
                        className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-md text-sm"
                    >
                        Bắt đầu xử lý
                    </Button>
                    <Button
                        onClick={() => onUpdateStatus(ticket.id, 'completed')}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm"
                    >
                        Hoàn thành
                    </Button>
                </div>
            </div>

            {showAddLog && (
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold mb-4">Thêm nhật ký</h3>
                    <textarea
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows="3"
                        value={newLog}
                        onChange={(e) => setNewLog(e.target.value)}
                        placeholder="Nhập nhật ký xử lý..."
                    />
                    <div className="flex gap-2 mt-4">
                        <Button
                            onClick={handleAddLog}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
                        >
                            Thêm nhật ký
                        </Button>
                        <Button
                            onClick={() => setShowAddLog(false)}
                            className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm"
                        >
                            Hủy
                        </Button>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Nhật ký xử lý</h3>
                <div className="space-y-4">
                    {logs.map((log) => (
                        <div key={log.id} className="border-l-4 border-blue-500 pl-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-sm font-medium text-gray-900">
                                        {log.user?.name || 'Không xác định'}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {new Date(log.timestamp).toLocaleString('vi-VN')}
                                    </p>
                                </div>
                                <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                                    {log.action}
                                </span>
                            </div>
                            <p className="text-sm text-gray-700 mt-2 whitespace-pre-wrap">
                                {log.message}
                            </p>
                        </div>
                    ))}
                    {logs.length === 0 && (
                        <p className="text-gray-500 text-center">Chưa có nhật ký nào</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TicketDetail;
