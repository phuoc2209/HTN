import React from 'react';
import Button from '../shared/UI/Button';

const ComplianceAlert = ({ violations, onResolve, onDismiss }) => {
    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'CRITICAL': return 'bg-red-100 border-red-500 text-red-800';
            case 'HIGH': return 'bg-orange-100 border-orange-500 text-orange-800';
            case 'MEDIUM': return 'bg-yellow-100 border-yellow-500 text-yellow-800';
            case 'LOW': return 'bg-blue-100 border-blue-500 text-blue-800';
            default: return 'bg-gray-100 border-gray-500 text-gray-800';
        }
    };

    const getSeverityLabel = (severity) => {
        switch (severity) {
            case 'CRITICAL': return 'Nghiêm trọng';
            case 'HIGH': return 'Cao';
            case 'MEDIUM': return 'Trung bình';
            case 'LOW': return 'Thấp';
            default: return 'Không xác định';
        }
    };

    const getTypeLabel = (type) => {
        switch (type) {
            case 'DAILY_OVERTIME': return 'Tăng ca hàng ngày';
            case 'MONTHLY_OVERTIME': return 'Tăng ca hàng tháng';
            case 'ANNUAL_OVERTIME': return 'Tăng ca hàng năm';
            case 'ABSENT_WITHOUT_LEAVE': return 'Nghỉ không phép';
            case 'MINIMUM_REST': return 'Nghỉ tối thiểu';
            case 'MAX_CONSECUTIVE_DAYS': return 'Làm việc liên tục';
            default: return 'Không xác định';
        }
    };

    if (!violations || violations.length === 0) {
        return (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                    <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-green-800">
                            Không có vi phạm tuân thủ
                        </h3>
                        <p className="text-sm text-green-700 mt-1">
                            Tất cả nhân viên đều tuân thủ quy định lao động.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">Cảnh báo tuân thủ lao động</h2>

                <div className="space-y-4">
                    {violations.map((violation) => (
                        <div
                            key={violation.id}
                            className={`border-l-4 p-4 rounded-r-lg ${getSeverityColor(violation.severity)}`}
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-2">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeverityColor(violation.severity)}`}>
                                            {getSeverityLabel(violation.severity)}
                                        </span>
                                        <span className="text-sm font-medium">
                                            {getTypeLabel(violation.type)}
                                        </span>
                                    </div>

                                    <p className="text-sm mb-2">
                                        <strong>Nhân viên:</strong> {violation.user?.name || 'Không xác định'}
                                    </p>

                                    <p className="text-sm mb-2">
                                        <strong>Ngày:</strong> {new Date(violation.date).toLocaleDateString('vi-VN')}
                                    </p>

                                    <p className="text-sm mb-3">
                                        {violation.message}
                                    </p>

                                    {violation.details && (
                                        <div className="bg-white bg-opacity-50 p-3 rounded text-sm">
                                            <strong>Chi tiết:</strong>
                                            <pre className="mt-1 whitespace-pre-wrap">
                                                {JSON.stringify(violation.details, null, 2)}
                                            </pre>
                                        </div>
                                    )}
                                </div>

                                <div className="flex space-x-2 ml-4">
                                    {!violation.isResolved && (
                                        <Button
                                            onClick={() => onResolve(violation.id)}
                                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 text-sm rounded"
                                        >
                                            Giải quyết
                                        </Button>
                                    )}
                                    <Button
                                        onClick={() => onDismiss(violation.id)}
                                        className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 text-sm rounded"
                                    >
                                        Bỏ qua
                                    </Button>
                                </div>
                            </div>

                            {violation.isResolved && (
                                <div className="mt-3 pt-3 border-t border-current border-opacity-20">
                                    <p className="text-sm">
                                        <strong>Đã giải quyết:</strong> {new Date(violation.resolvedAt).toLocaleDateString('vi-VN')}
                                    </p>
                                    {violation.resolutionNotes && (
                                        <p className="text-sm mt-1">
                                            <strong>Ghi chú:</strong> {violation.resolutionNotes}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ComplianceAlert;
