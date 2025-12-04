import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import Button from './UI/Button';
import Select from './UI/Select';

export default function ProjectForm({ project, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        code: project?.code || '',
        name: project?.name || '',
        status: project?.status || 'open',
        budget_amount: project?.budget_amount || 0,
        start_date: project?.start_date || '',
        end_date: project?.end_date || '',
        pm_user_id: project?.pm_user_id || '',
    });
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const res = await apiFetch('/users');
            if (res.success) {
                // Filter only users with project_manager or admin role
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

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = { ...formData };
        // Convert pm_user_id to number or null
        if (data.pm_user_id === '') {
            data.pm_user_id = null;
        } else {
            data.pm_user_id = parseInt(data.pm_user_id);
        }
        onSave(data);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mã dự án</label>
                    <input
                        type="text"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        className="input-field"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tên dự án</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="input-field"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngân sách</label>
                    <input
                        type="number"
                        value={formData.budget_amount}
                        onChange={(e) => setFormData({ ...formData, budget_amount: e.target.value })}
                        className="input-field"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                    <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="input-field"
                    >
                        <option value="open">Mở</option>
                        <option value="closed">Đóng</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày bắt đầu</label>
                    <input
                        type="date"
                        value={formData.start_date}
                        onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                        className="input-field"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ngày kết thúc</label>
                    <input
                        type="date"
                        value={formData.end_date}
                        onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                        className="input-field"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quản lý dự án</label>
                    <Select
                        value={formData.pm_user_id}
                        onChange={(value) => setFormData({ ...formData, pm_user_id: value })}
                        placeholder="Chọn quản lý dự án"
                        options={[
                            { value: '', label: 'Chưa chọn' },
                            ...users.map(user => ({
                                value: user.id,
                                label: `${user.name} (${user.email})`
                            }))
                        ]}
                    />
                </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" onClick={onCancel} variant="secondary">
                    Hủy
                </Button>
                <Button type="submit" className="btn-primary">
                    Lưu
                </Button>
            </div>
        </form>
    );
}
