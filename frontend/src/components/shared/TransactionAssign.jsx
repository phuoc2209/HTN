import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import Button from './UI/Button';
import Select from './UI/Select';

export default function TransactionAssign({ selectedTransactions, onComplete }) {
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        try {
            const res = await apiFetch('/projects');
            if (res.success) setProjects(res.data);
        } catch (e) {
            console.error('Lỗi tải dự án');
        }
    };


    const handleAssign = async () => {
        if (!selectedProject || selectedTransactions.length === 0) {
            alert('Vui lòng chọn dự án và giao dịch');
            return;
        }

        setLoading(true);
        try {
            await apiFetch('/transactions/assign', {
                method: 'POST',
                body: JSON.stringify({
                    ids: selectedTransactions,
                    project_id: parseInt(selectedProject)
                })
            });

            alert(`✅ Đã gán ${selectedTransactions.length} giao dịch vào dự án thành công!\n\nBạn có thể xem các giao dịch này trong tab "Dự án" bằng cách click vào dự án tương ứng.`);
            setSelectedProject('');
            onComplete && onComplete();
        } catch (e) {
            console.error('Lỗi gán giao dịch:', e);
            const errorMessage = e.response?.data?.message || 'Lỗi gán giao dịch';
            alert(`Lỗi: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="sticky top-20 z-30 bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 shadow-lg">
            <h3 className="text-lg font-medium text-blue-900 mb-3">
                Gán giao dịch ({selectedTransactions.length} giao dịch đã chọn)
            </h3>

            {selectedTransactions.length === 0 && (
                <div className="text-center py-4 text-gray-600">
                    <p>📋 Chọn giao dịch từ bảng bên dưới để gán vào dự án</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Dự án *
                    </label>
                    <Select
                        value={selectedProject}
                        onChange={setSelectedProject}
                        placeholder="Chọn dự án"
                        options={projects.map(p => ({ value: p.id, label: `${p.code} - ${p.name}` }))}
                        disabled={selectedTransactions.length === 0}
                    />
                </div>

                <div className="flex items-end">
                    <Button
                        onClick={handleAssign}
                        disabled={!selectedProject || loading || selectedTransactions.length === 0}
                        className="w-full"
                    >
                        {loading ? 'Đang gán...' : 'Gán giao dịch'}
                    </Button>
                </div>
            </div>
        </div>
    );
}

