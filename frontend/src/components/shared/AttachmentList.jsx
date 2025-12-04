import { useEffect, useState } from 'react';
import { API_BASE } from '../../lib/api';
import Button from './UI/Button';

export default function AttachmentList({ transactionId, projectId }) {
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);

    const load = async () => {
        const url = transactionId ? `${API_BASE}/attachments/by-transaction/${transactionId}` : `${API_BASE}/attachments/by-project/${projectId}`;
        const res = await fetch(url, { credentials: 'include' });
        const data = await res.json();
        if (data.success) setFiles(data.data);
    };

    useEffect(() => { load(); }, [transactionId, projectId]);

    const onUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const form = new FormData();
            form.append('file', file);
            if (transactionId) form.append('transaction_id', transactionId);
            if (projectId) form.append('project_id', projectId);
            const res = await fetch(`${API_BASE}/attachments`, { method: 'POST', body: form, credentials: 'include' });
            await res.json();
            await load();
        } finally { setUploading(false); }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center space-x-3">
                <label className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors">
                    <span className="mr-2">📎</span>
                    {uploading ? 'Đang tải...' : 'Tải lên file'}
                    <input
                        type="file"
                        onChange={onUpload}
                        disabled={uploading}
                        className="hidden"
                    />
                </label>
                {uploading && (
                    <div className="flex items-center text-sm text-gray-600">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                        Đang tải lên...
                    </div>
                )}
            </div>

            {files.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    <span className="text-4xl block mb-2">📎</span>
                    <p>Chưa có file đính kèm</p>
                </div>
            ) : (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-700">Files đã tải lên:</h4>
                    <div className="space-y-2">
                        {files.map(f => (
                            <div key={f.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                <div className="flex items-center space-x-3">
                                    <span className="text-lg">📄</span>
                                    <span className="text-sm font-medium text-gray-900">{f.file_name}</span>
                                </div>
                                <a
                                    href={`${window.location.origin}/uploads/${f.file_path.split('uploads\\')[1]?.replace(/\\/g, '/') || f.file_path}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                >
                                    Tải xuống
                                </a>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}


