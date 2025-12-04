import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';

const EmployeeProfileModal = ({ isOpen, onClose, employeeId }) => {
    const [activeTab, setActiveTab] = useState('info');
    const [employee, setEmployee] = useState(null);
    const [contracts, setContracts] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploadingDoc, setUploadingDoc] = useState(false);

    useEffect(() => {
        if (isOpen && employeeId) {
            fetchEmployeeData();
        }
    }, [isOpen, employeeId]);

    const fetchEmployeeData = async () => {
        try {
            setLoading(true);
            const [empRes, contractsRes, historyRes] = await Promise.all([
                api.get(`/hrms/employees/${employeeId}`),
                api.get(`/hrms/employees/${employeeId}/contracts`).catch(() => ({ data: [] })),
                api.get(`/hrms/employees/${employeeId}/history`).catch(() => ({ data: [] }))
            ]);

            setEmployee(empRes.data);
            setContracts(contractsRes.data || []);
            setHistory(historyRes.data || []);
            setDocuments(empRes.data?.documents || []);
        } catch (error) {
            console.error('Error fetching employee data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUploadDocument = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            setUploadingDoc(true);

            // For now, just send metadata without actual file
            await api.post(`/hrms/employees/${employeeId}/documents`, {
                documentType: 'other',
                description: file.name
            });

            alert('Tải tài liệu thành công!');
            fetchEmployeeData();
        } catch (error) {
            console.error('Error uploading document:', error);
            alert(error.response?.data?.message || 'Lỗi tải tài liệu!');
        } finally {
            setUploadingDoc(false);
        }
    };

    const handleDeleteDocument = async (docId) => {
        if (!confirm('Xóa tài liệu này?')) return;

        try {
            await api.delete(`/hrms/employees/${employeeId}/documents/${docId}`);
            alert('Đã xóa tài liệu!');
            fetchEmployeeData();
        } catch (error) {
            console.error('Error deleting document:', error);
            alert('Lỗi xóa tài liệu!');
        }
    };

    if (!isOpen) return null;

    const tabs = [
        { id: 'info', label: '📋 Thông tin', icon: '📋' },
        { id: 'contracts', label: '📄 Hợp đồng', icon: '📄' },
        { id: 'documents', label: '📎 Tài liệu', icon: '📎' },
        { id: 'history', label: '📜 Lịch sử', icon: '📜' }
    ];

    const statusColors = {
        active: 'bg-green-100 text-green-800',
        probation: 'bg-yellow-100 text-yellow-800',
        on_leave: 'bg-blue-100 text-blue-800',
        resigned: 'bg-red-100 text-red-800'
    };

    const statusLabels = {
        active: 'Đang làm việc',
        probation: 'Thử việc',
        on_leave: 'Tạm nghỉ',
        resigned: 'Nghỉ việc'
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold">{employee?.name || 'Đang tải...'}</h2>
                            <p className="text-indigo-100">{employee?.email}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 bg-gray-50">
                    <div className="flex space-x-1 p-2">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === tab.id
                                    ? 'bg-white text-indigo-600 shadow-sm'
                                    : 'text-gray-600 hover:bg-white hover:bg-opacity-50'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                        <div className="text-center py-12 text-gray-500">Đang tải dữ liệu...</div>
                    ) : (
                        <>
                            {/* Info Tab */}
                            {activeTab === 'info' && employee && (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Thông tin cơ bản</h3>
                                            <InfoRow label="Mã nhân viên" value={employee.employee_code || 'N/A'} />
                                            <InfoRow label="Email" value={employee.email} />
                                            <InfoRow label="Số điện thoại" value={employee.phone || 'N/A'} />
                                            <InfoRow label="Ngày sinh" value={employee.date_of_birth || 'N/A'} />
                                            <InfoRow label="Giới tính" value={employee.gender || 'N/A'} />
                                        </div>
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Thông tin công việc</h3>
                                            <InfoRow label="Phòng ban" value={employee.department?.name || 'N/A'} />
                                            <InfoRow label="Chức danh" value={employee.position || 'N/A'} />
                                            <InfoRow label="Ngày vào làm" value={employee.hire_date || 'N/A'} />
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600">Trạng thái</span>
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[employee.employment_status] || 'bg-gray-100 text-gray-800'}`}>
                                                    {statusLabels[employee.employment_status] || employee.employment_status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Contracts Tab */}
                            {activeTab === 'contracts' && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-semibold text-gray-900">Lịch sử hợp đồng</h3>
                                        <span className="text-sm text-gray-500">{contracts.length} hợp đồng</span>
                                    </div>
                                    {contracts.length === 0 ? (
                                        <div className="text-center py-12 text-gray-500">Chưa có hợp đồng nào</div>
                                    ) : (
                                        <div className="space-y-3">
                                            {contracts.map((contract, idx) => (
                                                <div key={contract.id || idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <span className="font-semibold text-gray-900">
                                                                    {contract.contract_type === 'probation' ? 'Hợp đồng thử việc' :
                                                                        contract.contract_type === 'fixed_term' ? 'Hợp đồng xác định thời hạn' :
                                                                            contract.contract_type === 'indefinite' ? 'Hợp đồng không thời hạn' : 'Hợp đồng'}
                                                                </span>
                                                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${contract.status === 'active' ? 'bg-green-100 text-green-700' :
                                                                    contract.status === 'expired' ? 'bg-gray-100 text-gray-700' :
                                                                        'bg-yellow-100 text-yellow-700'
                                                                    }`}>
                                                                    {contract.status}
                                                                </span>
                                                            </div>
                                                            <div className="text-sm text-gray-600 space-y-1">
                                                                <div>📅 Từ {contract.start_date} đến {contract.end_date || 'Không xác định'}</div>
                                                                <div>💰 Lương: {(contract.base_salary || 0).toLocaleString('vi-VN')} đ</div>
                                                                {contract.note && <div>📝 {contract.note}</div>}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Documents Tab */}
                            {activeTab === 'documents' && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-lg font-semibold text-gray-900">Tài liệu đính kèm</h3>
                                        <label className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer transition">
                                            {uploadingDoc ? 'Đang tải...' : '📤 Tải lên'}
                                            <input
                                                type="file"
                                                className="hidden"
                                                onChange={handleUploadDocument}
                                                disabled={uploadingDoc}
                                            />
                                        </label>
                                    </div>
                                    {documents.length === 0 ? (
                                        <div className="text-center py-12 text-gray-500">Chưa có tài liệu nào</div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {documents.map((doc, idx) => (
                                                <div key={doc.id || idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1">
                                                            <div className="font-medium text-gray-900">{doc.document_type || 'Tài liệu'}</div>
                                                            <div className="text-sm text-gray-600 mt-1">{doc.description || 'Không có mô tả'}</div>
                                                            <div className="text-xs text-gray-400 mt-2">
                                                                Tải lên: {doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString('vi-VN') : 'N/A'}
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => handleDeleteDocument(doc.id)}
                                                            className="text-red-600 hover:bg-red-50 p-2 rounded transition"
                                                        >
                                                            🗑️
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* History Tab */}
                            {activeTab === 'history' && (
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Lịch sử thay đổi</h3>
                                    {history.length === 0 ? (
                                        <div className="text-center py-12 text-gray-500">Chưa có lịch sử thay đổi</div>
                                    ) : (
                                        <div className="space-y-3">
                                            {history.map((log, idx) => (
                                                <div key={log.id || idx} className="border-l-4 border-indigo-500 bg-gray-50 p-4 rounded-r-lg">
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1">
                                                            <div className="font-medium text-gray-900">{log.change_type || 'Thay đổi'}</div>
                                                            <div className="text-sm text-gray-600 mt-1">{log.description || 'Không có mô tả'}</div>
                                                            <div className="text-xs text-gray-400 mt-2">
                                                                {log.changed_at ? new Date(log.changed_at).toLocaleString('vi-VN') : 'N/A'}
                                                                {log.changed_by_name && ` • Bởi ${log.changed_by_name}`}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t border-gray-200 p-4 bg-gray-50">
                    <div className="flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition"
                        >
                            Đóng
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const InfoRow = ({ label, value }) => (
    <div className="flex items-center justify-between">
        <span className="text-sm text-gray-600">{label}</span>
        <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
);

export default EmployeeProfileModal;
