import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import Button from './UI/Button';
import Select from './UI/Select';

export default function EnhancedRuleForm({ rule = null, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        priority: 1,
        field_to_match: 'description',
        match_type: 'keyword',
        pattern_to_match: '',
        amount_min: '',
        amount_max: '',
        exact_amount: '',
        assign_project_id: '',
        assign_category_id: '',
        is_active: true
    });
    const [projects, setProjects] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (rule) {
            setFormData({
                ...rule,
                amount_min: rule.amount_min || '',
                amount_max: rule.amount_max || '',
                exact_amount: rule.exact_amount || ''
            });
        }
        loadProjects();
        loadCategories();
    }, [rule]);

    const loadProjects = async () => {
        try {
            const res = await apiFetch('/projects');
            if (res.success) {
                setProjects(res.data);
            }
        } catch (e) {
            console.error('Error loading projects:', e);
        }
    };

    const loadCategories = async () => {
        try {
            const res = await apiFetch('/categories');
            if (res.success) {
                setCategories(res.data);
            }
        } catch (e) {
            console.error('Error loading categories:', e);
        }
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        // Clear amount fields when changing match type
        if (field === 'match_type') {
            setFormData(prev => ({
                ...prev,
                pattern_to_match: '',
                amount_min: '',
                amount_max: '',
                exact_amount: ''
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Prepare data for submission
            const submitData = { ...formData };

            // Clean up amount fields based on match type
            if (submitData.match_type === 'amount_range') {
                submitData.pattern_to_match = `${submitData.amount_min || 0}-${submitData.amount_max || 'MAX'}`;
                submitData.exact_amount = null;
            } else if (submitData.match_type === 'exact_amount') {
                submitData.pattern_to_match = submitData.exact_amount.toString();
                submitData.amount_min = null;
                submitData.amount_max = null;
            } else {
                submitData.amount_min = null;
                submitData.amount_max = null;
                submitData.exact_amount = null;
            }

            // Convert to numbers where needed
            if (submitData.assign_project_id) submitData.assign_project_id = parseInt(submitData.assign_project_id);
            if (submitData.assign_category_id) submitData.assign_category_id = parseInt(submitData.assign_category_id);
            if (submitData.amount_min) submitData.amount_min = parseFloat(submitData.amount_min);
            if (submitData.amount_max) submitData.amount_max = parseFloat(submitData.amount_max);
            if (submitData.exact_amount) submitData.exact_amount = parseFloat(submitData.exact_amount);

            const url = rule ? `/rules/${rule.id}` : '/rules';
            const method = rule ? 'PUT' : 'POST';

            const res = await apiFetch(url, {
                method,
                body: JSON.stringify(submitData)
            });

            if (res.success) {
                onSave && onSave(res.data);
            } else {
                setError(res.message || 'Lỗi lưu quy tắc');
            }
        } catch (e) {
            setError('Lỗi lưu quy tắc');
        } finally {
            setLoading(false);
        }
    };

    const getFieldOptions = () => {
        const baseFields = [
            { value: 'description', label: 'Mô tả giao dịch' },
            { value: 'counterparty', label: 'Đối tác' },
            { value: 'ref_no', label: 'Mã tham chiếu' },
            { value: 'channel', label: 'Kênh giao dịch' }
        ];

        if (formData.match_type === 'amount_range' || formData.match_type === 'exact_amount') {
            return [{ value: 'amount', label: 'Số tiền' }];
        }

        return baseFields;
    };

    const getMatchTypeOptions = () => [
        { value: 'keyword', label: 'Từ khóa' },
        { value: 'regex', label: 'Biểu thức chính quy' },
        { value: 'amount_range', label: 'Khoảng số tiền' },
        { value: 'exact_amount', label: 'Số tiền chính xác' }
    ];

    const renderPatternInput = () => {
        switch (formData.match_type) {
            case 'keyword':
                return (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Từ khóa (phân cách bằng dấu phẩy)
                        </label>
                        <input
                            type="text"
                            value={formData.pattern_to_match}
                            onChange={(e) => handleChange('pattern_to_match', e.target.value)}
                            className="input-field"
                            placeholder="VD: lương, thưởng, bonus"
                            required
                        />
                    </div>
                );

            case 'regex':
                return (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Biểu thức chính quy
                        </label>
                        <input
                            type="text"
                            value={formData.pattern_to_match}
                            onChange={(e) => handleChange('pattern_to_match', e.target.value)}
                            className="input-field"
                            placeholder="VD: /HD\s*\d+/i"
                            required
                        />
                    </div>
                );

            case 'amount_range':
                return (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Số tiền tối thiểu (VNĐ)
                            </label>
                            <input
                                type="number"
                                value={formData.amount_min}
                                onChange={(e) => handleChange('amount_min', e.target.value)}
                                className="input-field"
                                placeholder="0"
                                step="0.01"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Số tiền tối đa (VNĐ)
                            </label>
                            <input
                                type="number"
                                value={formData.amount_max}
                                onChange={(e) => handleChange('amount_max', e.target.value)}
                                className="input-field"
                                placeholder="Không giới hạn"
                                step="0.01"
                            />
                        </div>
                    </div>
                );

            case 'exact_amount':
                return (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Số tiền chính xác (VNĐ)
                        </label>
                        <input
                            type="number"
                            value={formData.exact_amount}
                            onChange={(e) => handleChange('exact_amount', e.target.value)}
                            className="input-field"
                            placeholder="VD: 1000000"
                            step="0.01"
                            required
                        />
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Độ ưu tiên
                    </label>
                    <input
                        type="number"
                        value={formData.priority}
                        onChange={(e) => handleChange('priority', parseInt(e.target.value))}
                        className="input-field"
                        min="1"
                        required
                    />
                    <p className="text-xs text-gray-500 mt-1">Số nhỏ hơn = ưu tiên cao hơn</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Loại khớp
                    </label>
                    <Select
                        value={formData.match_type}
                        onChange={(value) => handleChange('match_type', value)}
                        options={getMatchTypeOptions()}
                        placeholder="Chọn loại khớp"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Trường để khớp
                </label>
                <Select
                    value={formData.field_to_match}
                    onChange={(value) => handleChange('field_to_match', value)}
                    options={getFieldOptions()}
                    placeholder="Chọn trường"
                />
            </div>

            {renderPatternInput()}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Gán vào dự án
                    </label>
                    <Select
                        value={formData.assign_project_id}
                        onChange={(value) => handleChange('assign_project_id', value)}
                        options={projects.map(p => ({ value: p.id, label: `${p.code} - ${p.name}` }))}
                        placeholder="Chọn dự án"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Gán vào danh mục
                    </label>
                    <Select
                        value={formData.assign_category_id}
                        onChange={(value) => handleChange('assign_category_id', value)}
                        options={categories.map(c => ({ value: c.id, label: `${c.code} - ${c.name}` }))}
                        placeholder="Chọn danh mục"
                    />
                </div>
            </div>

            <div className="flex items-center">
                <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => handleChange('is_active', e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
                    Kích hoạt quy tắc
                </label>
            </div>

            {error && (
                <div className="p-4 bg-red-50 text-red-800 border border-red-200 rounded-lg">
                    <div className="flex items-center">
                        <span className="text-red-600 mr-2">⚠️</span>
                        <span>{error}</span>
                    </div>
                </div>
            )}

            <div className="flex space-x-4">
                <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1"
                >
                    {loading ? 'Đang lưu...' : (rule ? 'Cập nhật' : 'Tạo quy tắc')}
                </Button>
                <Button
                    type="button"
                    onClick={onCancel}
                    variant="secondary"
                    className="flex-1"
                >
                    Hủy
                </Button>
            </div>
        </form>
    );
}









