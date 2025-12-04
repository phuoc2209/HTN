import React, { useState } from 'react';

const TaskConfirmationModal = ({ task, onClose, onConfirm }) => {
    const [action, setAction] = useState('accept');
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (action === 'reject' && !note.trim()) {
            alert('Please provide a reason for rejection');
            return;
        }

        setLoading(true);
        try {
            await onConfirm(action, note);
        } catch (err) {
            console.error('Confirmation failed:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
            <div className="bg-white rounded-2xl max-w-2xl w-full mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-900">Confirm Task Assignment</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="p-6">
                    {/* Task Info */}
                    <div className="bg-gray-50 rounded-xl p-5 mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{task.title}</h3>
                        <p className="text-sm text-purple-600 font-medium mb-4">{task.ticketCode}</p>
                        <div className="space-y-2 text-sm text-gray-600">
                            <p><strong className="text-gray-900">Description:</strong> {task.description}</p>
                            <p><strong className="text-gray-900">Priority:</strong> <span className="capitalize">{task.priority}</span></p>
                            {task.expectedCompletionDate && (
                                <p><strong className="text-gray-900">Expected Completion:</strong> {new Date(task.expectedCompletionDate).toLocaleDateString('vi-VN')}</p>
                            )}
                            {task.estimatedHours && (
                                <p><strong className="text-gray-900">Estimated Hours:</strong> {task.estimatedHours}h</p>
                            )}
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="space-y-4 mb-6">
                            <label className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-green-500 transition-colors">
                                <input
                                    type="radio"
                                    value="accept"
                                    checked={action === 'accept'}
                                    onChange={(e) => setAction(e.target.value)}
                                    className="w-5 h-5 text-green-600"
                                />
                                <div className="flex items-center gap-3 flex-1">
                                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <span className="font-medium text-gray-900">Accept Task</span>
                                </div>
                            </label>

                            <label className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-red-500 transition-colors">
                                <input
                                    type="radio"
                                    value="reject"
                                    checked={action === 'reject'}
                                    onChange={(e) => setAction(e.target.value)}
                                    className="w-5 h-5 text-red-600"
                                />
                                <div className="flex items-center gap-3 flex-1">
                                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </div>
                                    <span className="font-medium text-gray-900">Reject Task</span>
                                </div>
                            </label>
                        </div>

                        {action === 'reject' && (
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Reason for Rejection *
                                </label>
                                <textarea
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Please explain why you are rejecting this task..."
                                    rows="4"
                                    required
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                                />
                            </div>
                        )}

                        {action === 'accept' && (
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Note (Optional)
                                </label>
                                <textarea
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Any comments or notes..."
                                    rows="3"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                                />
                            </div>
                        )}

                        {/* Footer */}
                        <div className="flex gap-3 justify-end">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={loading}
                                className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className={`px-6 py-2.5 rounded-lg font-medium transition-all disabled:opacity-50 ${action === 'accept'
                                        ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl'
                                        : 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white shadow-lg hover:shadow-xl'
                                    }`}
                            >
                                {loading ? 'Processing...' : action === 'accept' ? 'Accept Task' : 'Reject Task'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default TaskConfirmationModal;
