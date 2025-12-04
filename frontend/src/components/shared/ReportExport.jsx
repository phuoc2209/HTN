import { API_BASE } from '../../lib/api';
import Button from './UI/Button';
import { useState } from 'react';

export default function ReportExport({ projectId, from, to }) {
    const [loading, setLoading] = useState({ excel: false, csv: false, pdf: false });

    const onExport = async (format) => {
        if (!projectId) {
            alert('Vui lòng chọn dự án trước khi xuất báo cáo');
            return;
        }

        setLoading(prev => ({ ...prev, [format]: true }));

        try {
            const token = localStorage.getItem('token');
            const url = `${API_BASE}/reports/project-pnl?project_id=${encodeURIComponent(projectId)}&from=${encodeURIComponent(from || '')}&to=${encodeURIComponent(to || '')}&export=${format}`;

            // Create a temporary link element for download
            const link = document.createElement('a');
            link.href = url;
            link.style.display = 'none';

            // Add authorization header by creating a fetch request
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Accept': format === 'pdf' ? 'application/pdf' :
                        format === 'excel' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' :
                            'text/csv'
                },
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            // Get the blob data
            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);

            // Set filename based on format
            const filename = `project-pnl-${projectId}-${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : format}`;

            // Trigger download
            link.href = downloadUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Clean up
            window.URL.revokeObjectURL(downloadUrl);

        } catch (error) {
            console.error('Export error:', error);
            alert(`Lỗi xuất file ${format.toUpperCase()}: ${error.message}`);
        } finally {
            setLoading(prev => ({ ...prev, [format]: false }));
        }
    };

    return (
        <div className="flex space-x-2">
            <Button
                onClick={() => onExport('excel')}
                variant="secondary"
                className="text-sm px-3 py-1"
                disabled={loading.excel}
            >
                {loading.excel ? '⏳' : '📊'} Excel
            </Button>
            <Button
                onClick={() => onExport('csv')}
                variant="secondary"
                className="text-sm px-3 py-1"
                disabled={loading.csv}
            >
                {loading.csv ? '⏳' : '📄'} CSV
            </Button>
            <Button
                onClick={() => onExport('pdf')}
                variant="secondary"
                className="text-sm px-3 py-1"
                disabled={loading.pdf}
            >
                {loading.pdf ? '⏳' : '📋'} PDF
            </Button>
        </div>
    );
}


