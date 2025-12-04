import React, { useState, useEffect } from 'react';

const EditModal = ({
    isOpen,
    onClose,
    onSave,
    title = 'Chỉnh sửa',
    data = {},
    fields = [],
    isLoading = false
}) => {
    const [formData, setFormData] = useState(data || {});
    const [errors, setErrors] = useState({});

    useEffect(() => {
        // Initialize with default values
        const initialData = { ...data };
        fields.forEach(field => {
            if (field.defaultValue !== undefined && initialData[field.name] === undefined) {
                initialData[field.name] = field.defaultValue;
            }
        });
        setFormData(initialData);
    }, [data, fields]);

    const handleChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Basic validation
        const newErrors = {};
        fields.forEach(field => {
            if (field.required && !formData[field.name]) {
                newErrors[field.name] = `${field.label} là bắt buộc`;
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        onSave(formData);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {fields.map(field => {
                            // Skip fields that depend on unchecked checkboxes
                            if (field.dependsOn && !formData[field.dependsOn]) {
                                return null;
                            }

                            const isFullWidth = field.fullWidth || field.type === 'textarea';
                            const colSpan = isFullWidth ? 'md:col-span-2' : '';

                            return (
                                <div key={field.name} className={colSpan}>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        {field.label}
                                        {field.required && <span className="text-red-500 ml-1">*</span>}
                                    </label>

                                    {field.type === 'select' ? (
                                        <select
                                            value={(formData && formData[field.name]) || ''}
                                            onChange={(e) => handleChange(field.name, e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            disabled={field.disabled}
                                        >
                                            <option value="">-- Chọn --</option>
                                            {field.options && field.options.map(opt => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    ) : field.type === 'textarea' ? (
                                        <textarea
                                            value={(formData && formData[field.name]) || ''}
                                            onChange={(e) => handleChange(field.name, e.target.value)}
                                            placeholder={field.placeholder}
                                            rows={field.rows || 2}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            disabled={field.disabled}
                                        />
                                    ) : field.type === 'checkbox' ? (
                                        <div className="flex items-center h-10">
                                            <input
                                                type="checkbox"
                                                checked={formData[field.name] !== undefined ? formData[field.name] : (field.defaultValue || false)}
                                                onChange={(e) => handleChange(field.name, e.target.checked)}
                                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                disabled={field.disabled}
                                            />
                                            <span className="ml-2 text-sm text-gray-600">{field.checkboxLabel || 'Có'}</span>
                                        </div>
                                    ) : (
                                        <input
                                            type={field.type || 'text'}
                                            value={(formData && formData[field.name]) || ''}
                                            onChange={(e) => handleChange(field.name, e.target.value)}
                                            placeholder={field.placeholder}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            disabled={field.disabled}
                                        />
                                    )}

                                    {errors[field.name] && (
                                        <p className="mt-1 text-sm text-red-600">{errors[field.name]}</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                        >
                            {isLoading && (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            )}
                            Lưu
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditModal;
