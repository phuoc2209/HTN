import React from 'react';

const TaskTimeline = ({ logs }) => {
    const getActionConfig = (action) => {
        const configs = {
            'CREATE': { icon: 'M12 4v16m8-8H4', color: 'from-blue-500 to-cyan-600', bg: 'bg-blue-50', border: 'border-blue-200' },
            'ASSIGN': { icon: 'M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z', color: 'from-purple-500 to-indigo-600', bg: 'bg-purple-50', border: 'border-purple-200' },
            'REASSIGN': { icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z', color: 'from-purple-500 to-pink-600', bg: 'bg-purple-50', border: 'border-purple-200' },
            'ACCEPT': { icon: 'M5 13l4 4L19 7', color: 'from-green-500 to-emerald-600', bg: 'bg-green-50', border: 'border-green-200' },
            'REJECT': { icon: 'M6 18L18 6M6 6l12 12', color: 'from-red-500 to-rose-600', bg: 'bg-red-50', border: 'border-red-200' },
            'START': { icon: 'M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'from-blue-500 to-indigo-600', bg: 'bg-blue-50', border: 'border-blue-200' },
            'PROGRESS_UPDATE': { icon: 'M13 10V3L4 14h7v7l9-11h-7z', color: 'from-orange-500 to-amber-600', bg: 'bg-orange-50', border: 'border-orange-200' },
            'COMPLETE': { icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', color: 'from-green-500 to-teal-600', bg: 'bg-green-50', border: 'border-green-200' },
            'CANCEL': { icon: 'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636', color: 'from-gray-500 to-gray-600', bg: 'bg-gray-50', border: 'border-gray-200' },
            'COMMENT': { icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z', color: 'from-teal-500 to-cyan-600', bg: 'bg-teal-50', border: 'border-teal-200' },
            'STATUS_CHANGE': { icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15', color: 'from-blue-500 to-purple-600', bg: 'bg-blue-50', border: 'border-blue-200' },
            'UPDATE': { icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z', color: 'from-indigo-500 to-purple-600', bg: 'bg-indigo-50', border: 'border-indigo-200' }
        };
        return configs[action] || { icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', color: 'from-gray-500 to-gray-600', bg: 'bg-gray-50', border: 'border-gray-200' };
    };

    const formatTimestamp = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString('vi-VN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200"></div>

            {/* Timeline Items */}
            <div className="space-y-6">
                {logs.map((log) => {
                    const config = getActionConfig(log.action);
                    return (
                        <div key={log.id} className="relative pl-14">
                            {/* Marker */}
                            <div className={`absolute left-0 top-0 w-10 h-10 rounded-full bg-gradient-to-br ${config.color} flex items-center justify-center shadow-lg`}>
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={config.icon} />
                                </svg>
                            </div>

                            {/* Content */}
                            <div className={`${config.bg} border-l-4 ${config.border} rounded-lg p-4`}>
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-semibold text-gray-900 text-sm">
                                        {log.action.replace(/_/g, ' ')}
                                    </span>
                                    <span className="text-xs text-gray-500">{formatTimestamp(log.timestamp)}</span>
                                </div>
                                {log.user && (
                                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        <span className="font-medium">{log.user.name}</span>
                                    </div>
                                )}
                                {log.message && (
                                    <p className="text-sm text-gray-700 leading-relaxed">{log.message}</p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default TaskTimeline;
