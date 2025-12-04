import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import DataTable from '../../components/shared/DataTable';
import ExtensibleModal from '../../components/shared/ExtensibleModal';
import Button from '../../components/shared/UI/Button';

const userColumns = [
    { key: 'name', title: 'Tên' },
    { key: 'email', title: 'Email' },
    {
        key: 'role', title: 'Vai trò', render: (val) => {
            const roles = {
                admin: 'Quản trị viên',
                accountant: 'Kế toán',
                project_manager: 'Quản lý dự án',
                viewer: 'Người xem',
                partner: 'Đối tác'
            };

            // Handle different data formats
            let roleList = [];

            if (val === null || val === undefined || val === '') {
                return (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                        Chưa phân vai trò
                    </span>
                );
            }

            if (Array.isArray(val)) {
                roleList = val;
            } else if (typeof val === 'string') {
                // Try to parse as JSON first (for new format)
                try {
                    const parsed = JSON.parse(val);
                    if (Array.isArray(parsed)) {
                        roleList = parsed;
                    } else {
                        roleList = [parsed];
                    }
                } catch (e) {
                    // If not JSON, treat as single role (old format)
                    roleList = [val];
                }
            } else {
                roleList = [val];
            }

            // Convert all values to strings and filter out empty values
            roleList = roleList
                .map(role => String(role).trim())
                .filter(role => role && role !== '');

            if (roleList.length === 0) {
                return (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                        Chưa phân vai trò
                    </span>
                );
            }

            return (
                <div className="flex flex-wrap gap-1">
                    {roleList.map((role, index) => (
                        <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                            {roles[role] || role}
                        </span>
                    ))}
                </div>
            );
        }
    },
    { key: 'status', title: 'Trạng thái', render: (val) => val === 'active' ? 'Hoạt động' : 'Tạm dừng' },
    { key: 'created_at', title: 'Ngày tạo', render: (val) => val ? new Date(val).toLocaleDateString('vi-VN') : 'N/A' },
];

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [partners, setPartners] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

    useEffect(() => {
        loadUsers();
        loadPartners();
    }, []);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const res = await apiFetch('/users');
            if (res.success) setUsers(res.data);
        } catch (e) {
            console.error('Lỗi tải người dùng');
        } finally {
            setLoading(false);
        }
    };

    const loadPartners = async () => {
        try {
            const res = await apiFetch('/partners');
            if (res.success) setPartners(res.data);
        } catch (e) {
            console.error('Lỗi tải danh sách đối tác');
        }
    };

    const handleCreate = () => {
        setEditingUser(null);
        setShowModal(true);
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setShowModal(true);
    };


    const handleSave = async (formData) => {
        try {
            if (editingUser) {
                await apiFetch(`/users/${editingUser.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(formData)
                });

                // Show success notification with updated roles
                const roleNames = {
                    admin: 'Quản trị viên',
                    accountant: 'Kế toán',
                    project_manager: 'Quản lý dự án',
                    viewer: 'Người xem',
                    partner: 'Đối tác'
                };
                const roleText = Array.isArray(formData.role)
                    ? formData.role.map(role => roleNames[role] || role).join(', ')
                    : roleNames[formData.role] || formData.role;

                setNotification({
                    show: true,
                    message: `✅ Đã cập nhật thành công! Vai trò của ${formData.name} hiện tại: ${roleText}`,
                    type: 'success'
                });
            } else {
                await apiFetch('/users', {
                    method: 'POST',
                    body: JSON.stringify(formData)
                });

                setNotification({
                    show: true,
                    message: `✅ Đã tạo người dùng mới thành công!`,
                    type: 'success'
                });
            }
            setShowModal(false);
            loadUsers();

            // Auto hide notification after 5 seconds
            setTimeout(() => {
                setNotification({ show: false, message: '', type: 'success' });
            }, 5000);
        } catch (e) {
            console.error('Lỗi lưu người dùng');
            setNotification({
                show: true,
                message: '❌ Có lỗi xảy ra khi lưu người dùng. Vui lòng thử lại.',
                type: 'error'
            });
            setTimeout(() => {
                setNotification({ show: false, message: '', type: 'success' });
            }, 5000);
        }
    };

    return (
        <div className="p-6">
            {/* Success/Error Notification */}
            {notification.show && (
                <div className={`mb-4 p-4 rounded-lg border ${notification.type === 'success'
                    ? 'bg-green-50 text-green-800 border-green-200'
                    : 'bg-red-50 text-red-800 border-red-200'
                    }`}>
                    <div className="flex items-center justify-between">
                        <span className="font-medium">{notification.message}</span>
                        <button
                            onClick={() => setNotification({ show: false, message: '', type: 'success' })}
                            className="ml-4 text-gray-400 hover:text-gray-600"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}

            {/* Enhanced Header Section */}
            <div className="text-center">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                    👥 Quản lý Người dùng
                </h1>
                <p className="mt-3 text-lg text-gray-600">Quản lý tài khoản và phân quyền</p>
                <div className="mt-4 flex justify-center">
                    <div className="bg-gradient-to-r from-teal-50 to-cyan-50 px-6 py-3 rounded-full border border-teal-200">
                        <span className="text-sm font-medium text-teal-700">
                            🔐 Quản lý quyền truy cập và bảo mật
                        </span>
                    </div>
                </div>
            </div>

            {/* Enhanced Action Bar */}
            <div className="bg-gradient-to-r from-white to-gray-50 p-6 rounded-xl shadow-lg border border-gray-200">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                            <span className="text-xl">👤</span>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Thao tác nhanh</h3>
                            <p className="text-sm text-gray-600">Tạo và quản lý người dùng</p>
                        </div>
                    </div>
                    <Button
                        onClick={handleCreate}
                        className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 px-6 py-3 text-lg"
                    >
                        ➕ Tạo người dùng mới
                    </Button>
                </div>
            </div>

            {/* Enhanced Data Table */}
            <div className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-teal-50 to-cyan-50 px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                        <span className="text-2xl">📊</span>
                        <h3 className="text-lg font-semibold text-gray-900">Danh sách người dùng</h3>
                    </div>
                </div>
                <DataTable
                    endpoint="/users"
                    columns={userColumns}
                    onRowSelect={(id) => {
                        const user = users.find(u => u.id === id);
                        if (user) handleEdit(user);
                    }}
                />
            </div>

            <ExtensibleModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingUser ? 'Chỉnh sửa người dùng' : 'Tạo người dùng mới'}
                size="md"
            >
                <UserForm
                    user={editingUser}
                    partners={partners}
                    onSave={handleSave}
                    onCancel={() => setShowModal(false)}
                />
            </ExtensibleModal>
        </div>
    );
}

function UserForm({ user, onSave, onCancel, partners = [] }) {
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        password: '',
        role: user?.role || ['viewer'],
        status: user?.status || 'active',
        partner_id: user?.partner_id || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = { ...formData };

        // Validation
        if (!user && !data.password) {
            alert('Vui lòng nhập mật khẩu cho người dùng mới');
            return;
        }

        // Clean and validate roles - remove empty strings
        if (data.role) {
            data.role = data.role.filter(role => role && role.trim() !== '');
        }

        if (!data.role || data.role.length === 0) {
            alert('Vui lòng chọn ít nhất một vai trò cho người dùng');
            return;
        }

        if (user && !data.password) {
            delete data.password; // Don't update password if empty
        }

        console.log('Submitting user data:', data);
        onSave(data);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tên</label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="input-field"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="input-field"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mật khẩu {user && '(để trống nếu không đổi)'}
                    </label>
                    <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="input-field"
                        required={!user}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Vai trò</label>
                    <div className="space-y-2">
                        {[
                            { value: 'admin', label: 'Quản trị viên' },
                            { value: 'accountant', label: 'Kế toán' },
                            { value: 'project_manager', label: 'Quản lý dự án' },
                            { value: 'viewer', label: 'Người xem' },
                            { value: 'partner', label: 'Đối tác' }
                        ].map((role) => (
                            <label key={role.value} className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={formData.role.includes(role.value)}
                                    onChange={(e) => {
                                        const newRoles = e.target.checked
                                            ? [...formData.role, role.value]
                                            : formData.role.filter(r => r !== role.value);
                                        setFormData({ ...formData, role: newRoles });
                                    }}
                                    className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700">{role.label}</span>
                            </label>
                        ))}
                    </div>

                    {/* Selected roles summary */}
                    {formData.role.length > 0 && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm font-medium text-blue-800 mb-2">Vai trò đã chọn:</p>
                            <div className="flex flex-wrap gap-1">
                                {formData.role.map((role, index) => {
                                    const roleLabels = {
                                        admin: 'Quản trị viên',
                                        accountant: 'Kế toán',
                                        project_manager: 'Quản lý dự án',
                                        viewer: 'Người xem',
                                        partner: 'Đối tác'
                                    };
                                    return (
                                        <span
                                            key={index}
                                            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                                        >
                                            {roleLabels[role] || role}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                    <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="input-field"
                    >
                        <option value="active">Hoạt động</option>
                        <option value="inactive">Tạm dừng</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Đối tác (tùy chọn)</label>
                    <select
                        value={formData.partner_id}
                        onChange={(e) => setFormData({ ...formData, partner_id: e.target.value })}
                        className="input-field"
                    >
                        <option value="">Không chọn đối tác</option>
                        {partners.map(partner => (
                            <option key={partner.id} value={partner.id}>
                                {partner.name}
                            </option>
                        ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                        Chỉ cần thiết cho vai trò "Đối tác"
                    </p>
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
