import React from 'react';
import { useNavigate } from 'react-router-dom';

const TaskCard = ({ task, onConfirm, onRefresh, isAdmin }) => {
    const navigate = useNavigate();

    const statusConfig = {
        'new': { label: 'New', class: 'bg-blue-100 text-blue-800' },
        'assigned': { label: 'Assigned', class: 'bg-yellow-100 text-yellow-800' },
        'in_progress': { label: 'In Progress', class: 'bg-purple-100 text-purple-800' },
        'completed': { label: 'Completed', class: 'bg-green-100 text-green-800' },
        'cancelled': { label: 'Cancelled', class: 'bg-gray-100 text-gray-800' }
    };

    const priorityConfig = {
        'urgent': { label: 'Urgent', class: 'bg-red-100 text-red-800' },
        'high': { label: 'High', class: 'bg-orange-100 text-orange-800' },
        'normal': { label: 'Normal', class: 'bg-blue-100 text-blue-800' },
        'low': { label: 'Low', class: 'bg-gray-100 text-gray-800' }
    };

    const confirmationConfig = {
        'pending': { label: 'Pending Confirmation', class: 'bg-yellow-100 text-yellow-800' },
        'accepted': { label: 'Accepted', class: 'bg-green-100 text-green-800' },
        'rejected': { label: 'Rejected', class: 'bg-red-100 text-red-800' }
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('vi-VN');
    };

    const canConfirm = task.confirmationStatus === 'pending' && !isAdmin;

    return (
        <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-200 hover:-translate-y-1 overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                <span className="font-semibold text-purple-600">{task.ticketCode}</span>
                <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${priorityConfig[task.priority]?.class || priorityConfig.normal.class}`}>
                        {priorityConfig[task.priority]?.label || task.priority}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig[task.status]?.class || statusConfig.new.class}`}>
                        {statusConfig[task.status]?.label || task.status}
                    </span>
                </div>
            </div>

            {/* Body */}
            <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{task.title}</h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{task.description}</p>

                <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span>Owner: {task.owner?.name || '-'}</span>
                    </div>
                    {task.assignedUser && (
                        <div className="flex items-center gap-2 text-gray-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Assigned: {task.assignedUser.name}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-2 text-gray-600">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>Created: {formatDate(task.createdDate)}</span>
                    </div>
                    {task.expectedCompletionDate && (
                        <div className="flex items-center gap-2 text-gray-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Due: {formatDate(task.expectedCompletionDate)}</span>
                        </div>
                    )}
                </div>

                {task.confirmationStatus && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${confirmationConfig[task.confirmationStatus]?.class || ''}`}>
                            {confirmationConfig[task.confirmationStatus]?.label || task.confirmationStatus}
                        </span>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-2 justify-end">
                <button
                    onClick={() => navigate(`/it-support/tasks/${task.id}`)}
                    className="px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-medium transition-colors text-sm"
                >
                    View Details
                </button>

                {canConfirm && (
                    <button
                        onClick={() => onConfirm(task)}
                        className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-lg font-medium transition-all text-sm"
                    >
                        Confirm Task
                    </button>
                )}
            </div>
        </div>
    );
};

export default TaskCard;
