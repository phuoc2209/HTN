import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import Button from './UI/Button';

export default function AttachmentManager({ transactionId, projectId, onUpload }) {
    const [attachments, setAttachments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [showUpload, setShowUpload] = useState(false);
    const [uploadForm, setUploadForm] = useState({
        file: null,
        file_type: 'document',
        description: ''
    });

    useEffect(() => {
        loadAttachments();
    }, [transactionId, projectId]);

    const loadAttachments = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (transactionId) params.append('transaction_id', transactionId);
            if (projectId) params.append('project_id', projectId);

            const res = await apiFetch(`/attachments?${params}`);
            if (res.success) {
                setAttachments(res.data);
                setError('');
            }
        } catch (e) {
            setError('Lỗi tải danh sách file đính kèm');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setUploadForm(prev => ({ ...prev, file }));
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!uploadForm.file) {
            setError('Vui lòng chọn file');
            return;
        }

        setUploading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('file', uploadForm.file);
            formData.append('file_type', uploadForm.file_type);
            formData.append('description', uploadForm.description);

            if (transactionId) formData.append('transaction_id', transactionId);
            if (projectId) formData.append('project_id', projectId);

            const res = await fetch('/api/attachments/upload', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            const result = await res.json();

            if (result.success) {
                setUploadForm({ file: null, file_type: 'document', description: '' });
                setShowUpload(false);
                loadAttachments();
                onUpload && onUpload(result.data);
            } else {
                setError(result.message || 'Lỗi upload file');
            }
        } catch (e) {
            setError('Lỗi upload file');
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (attachmentId, filename) => {
        try {
            const response = await fetch(`/api/attachments/${attachmentId}/download`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                setError('Lỗi tải file');
            }
        } catch (e) {
            setError('Lỗi tải file');
        }
    };

    const handleDelete = async (attachmentId) => {
        if (!confirm('Bạn có chắc chắn muốn xóa file này?')) return;

        try {
            const res = await apiFetch(`/attachments/${attachmentId}`, {
                method: 'DELETE'
            });

            if (res.success) {
                loadAttachments();
            } else {
                setError(res.message || 'Lỗi xóa file');
            }
        } catch (e) {
            setError('Lỗi xóa file');
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getFileIcon = (mimeType) => {
        if (mimeType.includes('pdf')) return '📄';
        if (mimeType.includes('image')) return '🖼️';
        if (mimeType.includes('word')) return '📝';
        if (mimeType.includes('excel') || mimeType.includes('sheet')) return '📊';
        return '📎';
    };

    if (loading) {
        return (
            <div className="p-4 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Đang tải...</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Upload Section */}
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">File đính kèm</h3>
                <Button
                    onClick={() => setShowUpload(!showUpload)}
                    variant="secondary"
                    className="text-sm"
                >
                    {showUpload ? 'Hủy' : 'Thêm file'}
                </Button>
            </div>

            {showUpload && (
                <form onSubmit={handleUpload} className="card p-4 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Chọn file
                        </label>
                        <input
                            type="file"
                            onChange={handleFileChange}
                            className="input-field"
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Loại file
                        </label>
                        <select
                            value={uploadForm.file_type}
                            onChange={(e) => setUploadForm(prev => ({ ...prev, file_type: e.target.value }))}
                            className="input-field"
                        >
                            <option value="document">Tài liệu</option>
                            <option value="invoice">Hóa đơn</option>
                            <option value="contract">Hợp đồng</option>
                            <option value="receipt">Biên lai</option>
                            <option value="other">Khác</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Mô tả
                        </label>
                        <textarea
                            value={uploadForm.description}
                            onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                            className="input-field"
                            rows={3}
                            placeholder="Mô tả về file này..."
                        />
                    </div>

                    <div className="flex space-x-2">
                        <Button
                            type="submit"
                            disabled={uploading || !uploadForm.file}
                            className="flex-1"
                        >
                            {uploading ? 'Đang upload...' : 'Upload'}
                        </Button>
                        <Button
                            type="button"
                            onClick={() => setShowUpload(false)}
                            variant="secondary"
                            className="flex-1"
                        >
                            Hủy
                        </Button>
                    </div>
                </form>
            )}

            {/* Error Message */}
            {error && (
                <div className="p-4 bg-red-50 text-red-800 border border-red-200 rounded-lg">
                    <div className="flex items-center">
                        <span className="text-red-600 mr-2">⚠️</span>
                        <span>{error}</span>
                    </div>
                </div>
            )}

            {/* Attachments List */}
            {attachments.length > 0 ? (
                <div className="space-y-2">
                    {attachments.map(attachment => (
                        <div key={attachment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                                <span className="text-2xl">{getFileIcon(attachment.mime_type)}</span>
                                <div>
                                    <p className="font-medium text-gray-900">{attachment.original_name}</p>
                                    <p className="text-sm text-gray-600">
                                        {formatFileSize(attachment.file_size)} • {attachment.file_type}
                                        {attachment.description && ` • ${attachment.description}`}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Upload bởi {attachment.uploader?.name} • {new Date(attachment.created_at).toLocaleString('vi-VN')}
                                    </p>
                                </div>
                            </div>

                            <div className="flex space-x-2">
                                <Button
                                    onClick={() => handleDownload(attachment.id, attachment.original_name)}
                                    variant="secondary"
                                    className="text-sm px-3 py-1"
                                >
                                    📥 Tải
                                </Button>
                                <Button
                                    onClick={() => handleDelete(attachment.id)}
                                    variant="secondary"
                                    className="text-sm px-3 py-1 text-red-600 hover:text-red-800"
                                >
                                    🗑️
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-8 text-gray-500">
                    <span className="text-4xl block mb-2">📎</span>
                    <p>Chưa có file đính kèm nào</p>
                </div>
            )}
        </div>
    );
}









