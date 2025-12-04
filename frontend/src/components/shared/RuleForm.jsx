import { useState } from 'react';
import Button from './UI/Button';

export default function RuleForm({ rule, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        priority: rule?.priority || 1,
        field_to_match: rule?.field_to_match || 'description',
        pattern_to_match: rule?.pattern_to_match || '',
        match_type: rule?.match_type || 'keyword',
        assign_project_id: rule?.assign_project_id || null,
        assign_category_id: rule?.assign_category_id || null,
        is_active: rule?.is_active !== false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ưu tiên</label>
                    <input
                        type="number"
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                        className="input-field"
                        min="1"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Trường kiểm tra</label>
                    <select
                        value={formData.field_to_match}
                        onChange={(e) => setFormData({ ...formData, field_to_match: e.target.value })}
                        className="input-field"
                    >
                        <option value="description">Mô tả</option>
                        <option value="counterparty">Đối tác</option>
                        <option value="amount">Số tiền</option>
                        <option value="ref_no">Mã tham chiếu</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mẫu kiểm tra</label>
                    <input
                        type="text"
                        value={formData.pattern_to_match}
                        onChange={(e) => setFormData({ ...formData, pattern_to_match: e.target.value })}
                        className="input-field"
                        placeholder="VD: HD1234 hoặc /HD\s*\d+/i"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Loại khớp</label>
                    <select
                        value={formData.match_type}
                        onChange={(e) => setFormData({ ...formData, match_type: e.target.value })}
                        className="input-field"
                    >
                        <option value="keyword">Từ khóa</option>
                        <option value="regex">Regex</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gán dự án (ID)</label>
                    <input
                        type="number"
                        value={formData.assign_project_id || ''}
                        onChange={(e) => setFormData({ ...formData, assign_project_id: e.target.value ? parseInt(e.target.value) : null })}
                        className="input-field"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gán danh mục (ID)</label>
                    <input
                        type="number"
                        value={formData.assign_category_id || ''}
                        onChange={(e) => setFormData({ ...formData, assign_category_id: e.target.value ? parseInt(e.target.value) : null })}
                        className="input-field"
                    />
                </div>
            </div>
            <div className="flex items-center">
                <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-700">
                    Quy tắc hoạt động
                </label>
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
