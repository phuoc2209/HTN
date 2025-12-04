import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';
import ActionButtons from '../../components/shared/ActionButtons';

const resources = [
    { value: 'employees', label: 'Hồ sơ nhân viên' },
    { value: 'contracts', label: 'Hợp đồng' },
    { value: 'payroll', label: 'Lương' },
    { value: 'leave', label: 'Nghỉ phép' },
    { value: 'performance', label: 'Đánh giá KPI' },
    { value: 'training', label: 'Đào tạo' }
];

const Permissions = () => {
    const [permissions, setPermissions] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [form, setForm] = useState({
        user_id: '',
        resource: 'employees',
        can_view: true,
        can_edit: false,
        can_approve: false
    });
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingPermission, setEditingPermission] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const loadData = async () => {
        try {
            const [permRes, employeeRes] = await Promise.all([
                api.get('/hrms/permissions'),
                api.get('/hrms/employees')
            ]);
            setPermissions(Array.isArray(permRes.data) ? permRes.data : []);
            setEmployees(Array.isArray(employeeRes.data) ? employeeRes.data : []);
        } catch (error) {
            console.error('Failed to load HR permissions:', error);
            setPermissions([]);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleChange = (event) => {
        const { name, type, value, checked } = event.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!form.user_id) return;
        try {
            await api.post('/hrms/permissions', form);
            setForm((prev) => ({ ...prev, can_edit: false, can_approve: false }));
            loadData();
        } catch (error) {
            console.error('Failed to assign permission:', error);
        }
    };

    const handleEdit = (permission) => {
        setEditingPermission(permission);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/permissions/${editingPermission.id}`, data);
            setShowEditModal(false);
            loadData();
            alert('Cập nhật thành công!');
        } catch (error) {
            console.error('Error updating permission:', error);
            alert('Lỗi cập nhật!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/permissions/${deletingId}`);
            setShowDeleteModal(false);
            loadData();
            alert('Xóa thành công!');
        } catch (error) {
            console.error('Error deleting permission:', error);
            alert('Lỗi xóa!');
        }
    };

    const permissionFields = [
        { name: 'resource', label: 'Nguồn lực', type: 'select', required: true, options: resources.map(r => ({ value: r.value, label: r.label })) },
        { name: 'can_view', label: 'Cho phép xem', type: 'checkbox' },
        { name: 'can_edit', label: 'Cho phép chỉnh sửa', type: 'checkbox' },
        { name: 'can_approve', label: 'Cho phép phê duyệt', type: 'checkbox' }
    ];

    const removePermission = async (id) => {
        handleDeleteClick(id);
    };

    return (
        <div className="space-y-6">
            <div className="bg-white shadow rounded-lg p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Phân quyền nhân sự</h1>
                        <p className="text-gray-500">Tinh chỉnh quyền xem, chỉnh sửa và phê duyệt theo từng nguồn lực.</p>
                    </div>
                    <button
                        onClick={loadData}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                    >
                        Làm mới
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <select
                        name="user_id"
                        value={form.user_id}
                        onChange={handleChange}
                        className="px-4 py-2 border rounded-md"
                        required
                    >
                        <option value="">Chọn nhân viên</option>
                        {employees.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                                {emp.name}
                            </option>
                        ))}
                    </select>
                    <select
                        name="resource"
                        value={form.resource}
                        onChange={handleChange}
                        className="px-4 py-2 border rounded-md"
                    >
                        {resources.map((resource) => (
                            <option key={resource.value} value={resource.value}>{resource.label}</option>
                        ))}
                    </select>
                    <label className="inline-flex items-center space-x-2">
                        <input
                            type="checkbox"
                            name="can_edit"
                            checked={form.can_edit}
                            onChange={handleChange}
                        />
                        <span>Cho phép chỉnh sửa</span>
                    </label>
                    <label className="inline-flex items-center space-x-2">
                        <input
                            type="checkbox"
                            name="can_approve"
                            checked={form.can_approve}
                            onChange={handleChange}
                        />
                        <span>Cho phép phê duyệt</span>
                    </label>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md md:col-span-4"
                    >
                        Gán quyền
                    </button>
                </form>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Nhân viên</th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Nguồn lực</th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Xem</th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Chỉnh sửa</th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Phê duyệt</th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {permissions.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                                        Chưa có cấu hình phân quyền.
                                    </td>
                                </tr>
                            )}
                            {permissions.map((perm) => (
                                <tr key={perm.id}>
                                    <td className="px-4 py-3">
                                        <div className="font-medium text-gray-900">{perm.user?.name}</div>
                                        <div className="text-xs text-gray-500">{perm.user?.email}</div>
                                    </td>
                                    <td className="px-4 py-3 capitalize">{resources.find(r => r.value === perm.resource)?.label || perm.resource}</td>
                                    <td className="px-4 py-3">{perm.can_view ? '✓' : '-'}</td>
                                    <td className="px-4 py-3">{perm.can_edit ? '✓' : '-'}</td>
                                    <td className="px-4 py-3">{perm.can_approve ? '✓' : '-'}</td>
                                    <td className="px-4 py-3">
                                        <ActionButtons
                                            onEdit={() => handleEdit(perm)}
                                            onDelete={() => removePermission(perm.id)}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdate}
                title="Sửa phân quyền"
                data={editingPermission}
                fields={permissionFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa phân quyền"
                message="Bạn có chắc chắn muốn xóa phân quyền này?"
            />
        </div>
    );
};

export default Permissions;


