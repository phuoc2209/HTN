import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import Button from './UI/Button';
import Select from './UI/Select';

export default function ProjectActions({ selectedProjects, onComplete }) {
    const [users, setUsers] = useState([]);
    const [selectedPM, setSelectedPM] = useState('');
    const [action, setAction] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const res = await apiFetch('/users');
            if (res.success) {
                const pmUsers = res.data.filter(user => {
                    const userRoles = Array.isArray(user.role) ? user.role : [user.role];
                    return userRoles.includes('project_manager') || userRoles.includes('admin');
                });
                setUsers(pmUsers);
            }
        } catch (e) {
            console.error('Lỗi tải danh sách người dùng');
        }
    };

    const handleAssignPM = async () => {
        if (!selectedPM || selectedProjects.length === 0) {
            setError('Vui lòng chọn PM và dự án');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const promises = selectedProjects.map(projectId =>
                apiFetch(`/projects/${projectId}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        pm_user_id: parseInt(selectedPM)
                    })
                })
            );

            await Promise.all(promises);
            alert(`Đã phân công PM cho ${selectedProjects.length} dự án`);
            setSelectedPM('');
            onComplete && onComplete();
        } catch (e) {
            console.error('Lỗi phân công PM:', e);
            setError('Lỗi phân công PM: ' + (e.response?.data?.message || e.message));
        } finally {
            setLoading(false);
        }
    };

    const handleCloseProjects = async () => {
        if (selectedProjects.length === 0) {
            setError('Vui lòng chọn dự án');
            return;
        }

        const confirmed = window.confirm(
            `Bạn có chắc muốn đóng ${selectedProjects.length} dự án đã chọn? Hành động này không thể hoàn tác.`
        );

        if (!confirmed) return;

        setLoading(true);
        setError('');

        try {
            const promises = selectedProjects.map(projectId =>
                apiFetch(`/projects/${projectId}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        status: 'closed'
                    })
                })
            );

            await Promise.all(promises);
            alert(`Đã đóng ${selectedProjects.length} dự án`);
            onComplete && onComplete();
        } catch (e) {
            console.error('Lỗi đóng dự án:', e);
            setError('Lỗi đóng dự án: ' + (e.response?.data?.message || e.message));
        } finally {
            setLoading(false);
        }
    };

    const handleOpenProjects = async () => {
        if (selectedProjects.length === 0) {
            setError('Vui lòng chọn dự án');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const promises = selectedProjects.map(projectId =>
                apiFetch(`/projects/${projectId}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        status: 'open'
                    })
                })
            );

            await Promise.all(promises);
            alert(`Đã mở lại ${selectedProjects.length} dự án`);
            onComplete && onComplete();
        } catch (e) {
            console.error('Lỗi mở dự án:', e);
            setError('Lỗi mở dự án: ' + (e.response?.data?.message || e.message));
        } finally {
            setLoading(false);
        }
    };

    if (selectedProjects.length === 0) {
        return null;
    }

    return (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
                ⚡ Hành động nhanh ({selectedProjects.length} dự án đã chọn)
            </h3>

            {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Assign PM */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phân công PM
                    </label>
                    <Select
                        value={selectedPM}
                        onChange={setSelectedPM}
                        placeholder="Chọn PM"
                        options={[
                            { value: '', label: 'Chọn PM' },
                            ...users.map(user => ({
                                value: user.id,
                                label: user.name
                            }))
                        ]}
                    />
                </div>

                <div className="flex items-end">
                    <Button
                        onClick={handleAssignPM}
                        disabled={!selectedPM || loading}
                        variant="secondary"
                        className="w-full"
                    >
                        {loading ? 'Đang phân công...' : '👤 Phân công PM'}
                    </Button>
                </div>

                <div className="flex items-end">
                    <Button
                        onClick={handleCloseProjects}
                        disabled={loading}
                        variant="secondary"
                        className="w-full bg-red-500 hover:bg-red-600 text-white"
                    >
                        {loading ? 'Đang đóng...' : '🔒 Đóng dự án'}
                    </Button>
                </div>

                <div className="flex items-end">
                    <Button
                        onClick={handleOpenProjects}
                        disabled={loading}
                        variant="secondary"
                        className="w-full bg-green-500 hover:bg-green-600 text-white"
                    >
                        {loading ? 'Đang mở...' : '🔓 Mở dự án'}
                    </Button>
                </div>
            </div>
        </div>
    );
}







