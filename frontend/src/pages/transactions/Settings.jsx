import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import DataTable from '../../components/shared/DataTable';
import ExtensibleModal from '../../components/shared/ExtensibleModal';
import Button from '../../components/shared/UI/Button';
import SettingsTabs from '../../components/shared/SettingsTabs';

const categoryColumns = [
    { key: 'code', title: 'Mã danh mục' },
    { key: 'name', title: 'Tên danh mục' },
    {
        key: 'type',
        title: 'Loại',
        render: (val) => (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${val === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                {val === 'income' ? 'Thu nhập' : 'Chi phí'}
            </span>
        )
    },
];

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('categories');
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        setLoading(true);
        try {
            const res = await apiFetch('/categories');
            if (res.success) setCategories(res.data);
        } catch (e) {
            console.error('Lỗi tải danh mục');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingCategory(null);
        setShowModal(true);
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setShowModal(true);
    };

    const handleSave = async (formData) => {
        try {
            if (editingCategory) {
                await apiFetch(`/categories/${editingCategory.id}`, {
                    method: 'PUT',
                    body: JSON.stringify(formData)
                });
            } else {
                await apiFetch('/categories', {
                    method: 'POST',
                    body: JSON.stringify(formData)
                });
            }
            setShowModal(false);
            loadCategories();
        } catch (e) {
            console.error('Lỗi lưu danh mục');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Bạn có chắc muốn xóa danh mục này?')) {
            try {
                await apiFetch(`/categories/${id}`, { method: 'DELETE' });
                loadCategories();
            } catch (e) {
                console.error('Lỗi xóa danh mục');
            }
        }
    };

    return (
        <div className="p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Cài đặt Hệ thống</h1>
                <p className="mt-2 text-gray-600">Quản lý cấu hình và danh mục</p>
            </div>

            <SettingsTabs activeTab={activeTab} onTabChange={setActiveTab} />

            {activeTab === 'categories' && (
                <div className="mt-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold text-gray-900">Danh mục Thu/Chi</h2>
                        <Button onClick={handleCreate} className="btn-primary">
                            ➕ Thêm danh mục
                        </Button>
                    </div>

                    <div className="card">
                        <DataTable
                            endpoint="/categories"
                            columns={categoryColumns}
                            onRowSelect={(id) => {
                                const category = categories.find(c => c.id === id);
                                if (category) handleEdit(category);
                            }}
                        />
                    </div>
                </div>
            )}

            {activeTab === 'accounts' && (
                <div className="mt-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Tài khoản Ngân hàng</h2>
                    <div className="card p-12 text-center">
                        <span className="text-6xl mb-4 block">🏦</span>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Quản lý tài khoản</h3>
                        <p className="text-gray-600">Chức năng đang được phát triển</p>
                    </div>
                </div>
            )}

            {activeTab === 'system' && (
                <div className="mt-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Cài đặt Hệ thống</h2>
                    <div className="card p-12 text-center">
                        <span className="text-6xl mb-4 block">⚙️</span>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Cấu hình hệ thống</h3>
                        <p className="text-gray-600">Chức năng đang được phát triển</p>
                    </div>
                </div>
            )}

            <ExtensibleModal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title={editingCategory ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
                size="md"
            >
                <CategoryForm
                    category={editingCategory}
                    onSave={handleSave}
                    onCancel={() => setShowModal(false)}
                />
            </ExtensibleModal>
        </div>
    );
}

function CategoryForm({ category, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        code: category?.code || '',
        name: category?.name || '',
        type: category?.type || 'income',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mã danh mục</label>
                <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="input-field"
                    required
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên danh mục</label>
                <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    required
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loại</label>
                <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="input-field"
                >
                    <option value="income">Thu nhập</option>
                    <option value="expense">Chi phí</option>
                </select>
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