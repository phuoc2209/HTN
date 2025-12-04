import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTasks } from '../../hooks/useTasks';
import { useAuth } from '../../contexts/AuthContext';
import TaskTimeline from './components/TaskTimeline';

const TaskDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { getTaskById, updateProgress, completeTask, loading } = useTasks();

    const [task, setTask] = useState(null);
    const [showProgressForm, setShowProgressForm] = useState(false);
    const [showCompleteForm, setShowCompleteForm] = useState(false);
    const [progressNote, setProgressNote] = useState('');
    const [actualHours, setActualHours] = useState('');
    const [resultDescription, setResultDescription] = useState('');

    useEffect(() => {
        loadTask();
    }, [id]);

    const loadTask = async () => {
        try {
            const data = await getTaskById(id);
            setTask(data);
        } catch (err) {
            console.error('Failed to load task:', err);
        }
    };

    const handleUpdateProgress = async (e) => {
        e.preventDefault();
        try {
            await updateProgress(id, progressNote, parseFloat(actualHours) || 0);
            setShowProgressForm(false);
            setProgressNote('');
            setActualHours('');
            loadTask();
        } catch (err) {
            console.error('Update progress failed:', err);
        }
    };

    const handleComplete = async (e) => {
        e.preventDefault();
        try {
            await completeTask(id, resultDescription, parseFloat(actualHours) || 0, []);
            setShowCompleteForm(false);
            loadTask();
        } catch (err) {
            console.error('Complete task failed:', err);
        }
    };

    if (!task) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    const canUpdateProgress = task.assignedTo === user?.id && task.status === 'in_progress';
    const canComplete = task.assignedTo === user?.id && task.status === 'in_progress';

    const statusConfig = {
        'new': 'bg-blue-100 text-blue-800',
        'assigned': 'bg-yellow-100 text-yellow-800',
        'in_progress': 'bg-purple-100 text-purple-800',
        'completed': 'bg-green-100 text-green-800',
        'cancelled': 'bg-gray-100 text-gray-800'
    };

    const priorityConfig = {
        'urgent': 'bg-red-100 text-red-800',
        'high': 'bg-orange-100 text-orange-800',
        'normal': 'bg-blue-100 text-blue-800',
        'low': 'bg-gray-100 text-gray-800'
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={() => navigate('/it-support/tickets')}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h1 className="text-2xl font-bold text-gray-900">Task Detail</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Task Header */}
                    <div className="bg-white rounded-xl shadow-md p-6">
                        <div className="flex justify-between items-start mb-4 pb-4 border-b-2 border-gray-100">
                            <div className="text-lg font-bold text-purple-600">{task.ticketCode}</div>
                            <div className="flex gap-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig[task.status]}`}>
                                    {task.status}
                                </span>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${priorityConfig[task.priority]}`}>
                                    {task.priority}
                                </span>
                                {task.confirmationStatus && (
                                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                        {task.confirmationStatus}
                                    </span>
                                )}
                            </div>
                        </div>

                        <h2 className="text-2xl font-bold text-gray-900 mb-6">{task.title}</h2>

                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-700 mb-2">Description</h3>
                            <p className="text-gray-600 leading-relaxed">{task.description}</p>
                        </div>

                        {/* Info Grid */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="text-xs font-medium text-gray-500">Owner</label>
                                <div className="text-sm font-medium text-gray-900">{task.owner?.name}</div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-500">Assigned To</label>
                                <div className="text-sm font-medium text-gray-900">{task.assignedUser?.name || '-'}</div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-500">Created Date</label>
                                <div className="text-sm font-medium text-gray-900">
                                    {task.createdDate ? new Date(task.createdDate).toLocaleString('vi-VN') : '-'}
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-500">Expected Completion</label>
                                <div className="text-sm font-medium text-gray-900">
                                    {task.expectedCompletionDate ? new Date(task.expectedCompletionDate).toLocaleDateString('vi-VN') : '-'}
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-500">Actual Completion</label>
                                <div className="text-sm font-medium text-gray-900">
                                    {task.actualCompletionDate ? new Date(task.actualCompletionDate).toLocaleString('vi-VN') : '-'}
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-500">Estimated Hours</label>
                                <div className="text-sm font-medium text-gray-900">{task.estimatedHours || '-'}</div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-500">Actual Hours</label>
                                <div className="text-sm font-medium text-gray-900">{task.actualHours || '-'}</div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-500">Confirmer</label>
                                <div className="text-sm font-medium text-gray-900">{task.confirmer?.name || '-'}</div>
                            </div>
                        </div>

                        {task.solutionText && (
                            <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
                                <h3 className="text-sm font-semibold text-green-900 mb-2">Solution</h3>
                                <p className="text-sm text-green-800">{task.solutionText}</p>
                            </div>
                        )}

                        {task.customerComment && (
                            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                                <h3 className="text-sm font-semibold text-blue-900 mb-2">Customer Comment</h3>
                                <p className="text-sm text-blue-800">{task.customerComment}</p>
                            </div>
                        )}

                        {task.rejectionReason && (
                            <div className="mb-6 p-4 bg-red-50 rounded-lg border border-red-200">
                                <h3 className="text-sm font-semibold text-red-900 mb-2">Rejection Reason</h3>
                                <p className="text-sm text-red-800">{task.rejectionReason}</p>
                            </div>
                        )}

                        {/* Action Buttons */}
                        {(canUpdateProgress || canComplete) && (
                            <div className="flex gap-3 pt-6 border-t-2 border-gray-100">
                                {canUpdateProgress && !showProgressForm && (
                                    <button
                                        onClick={() => setShowProgressForm(true)}
                                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-lg font-medium transition-all shadow-lg"
                                    >
                                        Update Progress
                                    </button>
                                )}
                                {canComplete && !showCompleteForm && (
                                    <button
                                        onClick={() => setShowCompleteForm(true)}
                                        className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg font-medium transition-all shadow-lg"
                                    >
                                        Complete Task
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Progress Form */}
                    {showProgressForm && (
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Update Progress</h3>
                            <form onSubmit={handleUpdateProgress}>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Progress Note *</label>
                                    <textarea
                                        value={progressNote}
                                        onChange={(e) => setProgressNote(e.target.value)}
                                        placeholder="Describe your progress..."
                                        rows="4"
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Actual Hours Spent</label>
                                    <input
                                        type="number"
                                        value={actualHours}
                                        onChange={(e) => setActualHours(e.target.value)}
                                        placeholder="0"
                                        step="0.5"
                                        min="0"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowProgressForm(false)}
                                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-lg font-medium transition-all shadow-lg disabled:opacity-50"
                                    >
                                        {loading ? 'Updating...' : 'Update Progress'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Complete Form */}
                    {showCompleteForm && (
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Complete Task</h3>
                            <form onSubmit={handleComplete}>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Solution & Result Description *</label>
                                    <textarea
                                        value={resultDescription}
                                        onChange={(e) => setResultDescription(e.target.value)}
                                        placeholder="Describe the solution and results..."
                                        rows="6"
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Total Actual Hours</label>
                                    <input
                                        type="number"
                                        value={actualHours}
                                        onChange={(e) => setActualHours(e.target.value)}
                                        placeholder="0"
                                        step="0.5"
                                        min="0"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowCompleteForm(false)}
                                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg font-medium transition-all shadow-lg disabled:opacity-50"
                                    >
                                        {loading ? 'Completing...' : 'Complete Task'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>

                {/* Timeline Sidebar */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-md p-6 sticky top-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-6">Timeline</h3>
                        {task.logs && task.logs.length > 0 ? (
                            <TaskTimeline logs={task.logs} />
                        ) : (
                            <p className="text-center text-gray-500 py-8">No activity yet</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskDetail;
