import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import Button from './UI/Button';
import Select from './UI/Select';

export default function TemplateManager() {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        bank_name: 'ACB',
        file_type: 'excel',
        header_row: 1,
        data_start_row: 2,
        date_format: 'YYYY-MM-DD',
        amount_separator: '.',
        decimal_separator: '.',
        is_default: false,
        column_mapping: {}
    });
    const [columnMapping, setColumnMapping] = useState({});

    useEffect(() => {
        loadTemplates();
    }, []);

    const loadTemplates = async () => {
        setLoading(true);
        try {
            const res = await apiFetch('/templates');
            if (res.success) {
                setTemplates(res.data);
                setError('');
            }
        } catch (e) {
            setError('Lỗi tải danh sách template');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const submitData = {
                ...formData,
                column_mapping: columnMapping
            };

            const url = editingTemplate ? `/templates/${editingTemplate.id}` : '/templates';
            const method = editingTemplate ? 'PUT' : 'POST';

            const res = await apiFetch(url, {
                method,
                body: JSON.stringify(submitData)
            });

            if (res.success) {
                setShowForm(false);
                setEditingTemplate(null);
                resetForm();
                loadTemplates();
            } else {
                setError(res.message || 'Lỗi lưu template');
            }
        } catch (e) {
            setError('Lỗi lưu template');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (template) => {
        setEditingTemplate(template);
        setFormData({
            name: template.name,
            description: template.description,
            bank_name: template.bank_name,
            file_type: template.file_type,
            header_row: template.header_row,
            data_start_row: template.data_start_row,
            date_format: template.date_format,
            amount_separator: template.amount_separator,
            decimal_separator: template.decimal_separator,
            is_default: template.is_default
        });
        setColumnMapping(template.column_mapping || {});
        setShowForm(true);
    };

    const handleDelete = async (template) => {
        if (!confirm(`Bạn có chắc chắn muốn xóa template "${template.name}"?`)) return;

        try {
            const res = await apiFetch(`/templates/${template.id}`, {
                method: 'DELETE'
            });

            if (res.success) {
                loadTemplates();
            } else {
                setError(res.message || 'Lỗi xóa template');
            }
        } catch (e) {
            setError('Lỗi xóa template');
        }
    };

    const handleDuplicate = async (template) => {
        const newName = prompt('Nhập tên cho template mới:', `${template.name} (Copy)`);
        if (!newName) return;

        try {
            const res = await apiFetch(`/templates/${template.id}/duplicate`, {
                method: 'POST',
                body: JSON.stringify({ name: newName })
            });

            if (res.success) {
                loadTemplates();
            } else {
                setError(res.message || 'Lỗi sao chép template');
            }
        } catch (e) {
            setError('Lỗi sao chép template');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            bank_name: 'ACB',
            file_type: 'excel',
            header_row: 1,
            data_start_row: 2,
            date_format: 'YYYY-MM-DD',
            amount_separator: '.',
            decimal_separator: '.',
            is_default: false
        });
        setColumnMapping({});
    };

    const handleColumnMappingChange = (excelColumn, internalField) => {
        setColumnMapping(prev => ({
            ...prev,
            [excelColumn]: internalField || null
        }));
    };

    const standardFields = [
        'account_no', 'transaction_date', 'value_date', 'amount', 'direction',
        'balance', 'description', 'ref_no', 'counterparty', 'channel', 'bank_fee'
    ];

    if (loading && templates.length === 0) {
        return (
            <div className="p-4 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Đang tải...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Quản lý Template Import</h2>
                <Button onClick={() => setShowForm(true)}>
                    Tạo template mới
                </Button>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-800 border border-red-200 rounded-lg">
                    <div className="flex items-center">
                        <span className="text-red-600 mr-2">⚠️</span>
                        <span>{error}</span>
                    </div>
                </div>
            )}

            {/* Templates List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map(template => (
                    <div key={template.id} className="card p-4">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-medium text-gray-900">{template.name}</h3>
                            {template.is_default && (
                                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                    Mặc định
                                </span>
                            )}
                        </div>

                        <p className="text-sm text-gray-600 mb-2">{template.description}</p>

                        <div className="text-xs text-gray-500 space-y-1">
                            <div>Ngân hàng: {template.bank_name}</div>
                            <div>Loại file: {template.file_type.toUpperCase()}</div>
                            <div>Tạo bởi: {template.creator?.name}</div>
                        </div>

                        <div className="flex space-x-2 mt-4">
                            <Button
                                onClick={() => handleEdit(template)}
                                variant="secondary"
                                className="text-xs px-2 py-1"
                            >
                                Sửa
                            </Button>
                            <Button
                                onClick={() => handleDuplicate(template)}
                                variant="secondary"
                                className="text-xs px-2 py-1"
                            >
                                Sao chép
                            </Button>
                            {!template.is_default && (
                                <Button
                                    onClick={() => handleDelete(template)}
                                    variant="secondary"
                                    className="text-xs px-2 py-1 text-red-600"
                                >
                                    Xóa
                                </Button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Template Form */}
            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">
                                {editingTemplate ? 'Chỉnh sửa template' : 'Tạo template mới'}
                            </h3>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Tên template
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                            className="input-field"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Ngân hàng
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.bank_name}
                                            onChange={(e) => setFormData(prev => ({ ...prev, bank_name: e.target.value }))}
                                            className="input-field"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Mô tả
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                        className="input-field"
                                        rows={3}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Loại file
                                        </label>
                                        <Select
                                            value={formData.file_type}
                                            onChange={(value) => setFormData(prev => ({ ...prev, file_type: value }))}
                                            options={[
                                                { value: 'excel', label: 'Excel' },
                                                { value: 'csv', label: 'CSV' }
                                            ]}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Dòng header
                                        </label>
                                        <input
                                            type="number"
                                            value={formData.header_row}
                                            onChange={(e) => setFormData(prev => ({ ...prev, header_row: parseInt(e.target.value) }))}
                                            className="input-field"
                                            min="1"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Dòng bắt đầu dữ liệu
                                        </label>
                                        <input
                                            type="number"
                                            value={formData.data_start_row}
                                            onChange={(e) => setFormData(prev => ({ ...prev, data_start_row: parseInt(e.target.value) }))}
                                            className="input-field"
                                            min="1"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Column Mapping */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Mapping cột (Cột Excel → Trường hệ thống)
                                    </label>
                                    <div className="space-y-2">
                                        {Object.entries(columnMapping).map(([excelColumn, internalField], index) => (
                                            <div key={index} className="flex items-center space-x-2">
                                                <input
                                                    type="text"
                                                    value={excelColumn}
                                                    onChange={(e) => {
                                                        const newMapping = { ...columnMapping };
                                                        delete newMapping[excelColumn];
                                                        newMapping[e.target.value] = internalField;
                                                        setColumnMapping(newMapping);
                                                    }}
                                                    className="input-field flex-1"
                                                    placeholder="Tên cột trong Excel"
                                                />
                                                <span>→</span>
                                                <Select
                                                    value={internalField || ''}
                                                    onChange={(value) => handleColumnMappingChange(excelColumn, value)}
                                                    options={[
                                                        { value: '', label: 'Không mapping' },
                                                        ...standardFields.map(field => ({ value: field, label: field }))
                                                    ]}
                                                    className="flex-1"
                                                />
                                                <Button
                                                    type="button"
                                                    onClick={() => {
                                                        const newMapping = { ...columnMapping };
                                                        delete newMapping[excelColumn];
                                                        setColumnMapping(newMapping);
                                                    }}
                                                    variant="secondary"
                                                    className="text-xs px-2 py-1"
                                                >
                                                    Xóa
                                                </Button>
                                            </div>
                                        ))}

                                        <Button
                                            type="button"
                                            onClick={() => setColumnMapping(prev => ({ ...prev, '': '' }))}
                                            variant="secondary"
                                            className="text-sm"
                                        >
                                            Thêm mapping
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="is_default"
                                        checked={formData.is_default}
                                        onChange={(e) => setFormData(prev => ({ ...prev, is_default: e.target.checked }))}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    />
                                    <label htmlFor="is_default" className="ml-2 block text-sm text-gray-900">
                                        Đặt làm template mặc định
                                    </label>
                                </div>

                                <div className="flex space-x-4 pt-4">
                                    <Button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1"
                                    >
                                        {loading ? 'Đang lưu...' : (editingTemplate ? 'Cập nhật' : 'Tạo template')}
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={() => {
                                            setShowForm(false);
                                            setEditingTemplate(null);
                                            resetForm();
                                        }}
                                        variant="secondary"
                                        className="flex-1"
                                    >
                                        Hủy
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}









