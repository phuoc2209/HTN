import { useState, useEffect } from 'react';
import { apiFetch } from '../../lib/api';
import Button from './UI/Button';

export default function ReportFilter({ onFilterChange }) {
    const [projects, setProjects] = useState([]);
    const [categories, setCategories] = useState([]);
    const [filters, setFilters] = useState({
        project_id: '',
        category_id: '',
        from_date: '',
        to_date: '',
        direction: '',
        status: '',
        min_amount: '',
        max_amount: ''
    });

    useEffect(() => {
        loadProjects();
        loadCategories();
    }, []);

    const loadProjects = async () => {
        try {
            const res = await apiFetch('/projects');
            if (res.success) setProjects(res.data);
        } catch (e) {
            console.error('Lỗi tải dự án');
        }
    };

    const loadCategories = async () => {
        try {
            const res = await apiFetch('/categories');
            if (res.success) setCategories(res.data);
        } catch (e) {
            console.error('Lỗi tải danh mục');
        }
    };

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        onFilterChange && onFilterChange(newFilters);
    };

    const resetFilters = () => {
        const emptyFilters = {
            project_id: '',
            category_id: '',
            from_date: '',
            to_date: '',
            direction: '',
            status: '',
            min_amount: '',
            max_amount: ''
        };
        setFilters(emptyFilters);
        onFilterChange && onFilterChange(emptyFilters);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Bộ lọc báo cáo</h3>
                <Button onClick={resetFilters} variant="secondary" size="sm">
                    🔄 Đặt lại
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Dự án</label>
                    <select
                        value={filters.project_id}
                        onChange={(e) => handleFilterChange('project_id', e.target.value)}
                        className="input-field"
                    >
                        <option value="">Tất cả dự án</option>
                        {projects.map(project => (
                            <option key={project.id} value={project.id}>
                                {project.code} - {project.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Danh mục</label>
                    <select
                        value={filters.category_id}
                        onChange={(e) => handleFilterChange('category_id', e.target.value)}
                        className="input-field"
                    >
                        <option value="">Tất cả danh mục</option>
                        {categories.map(category => (
                            <option key={category.id} value={category.id}>
                                {category.code} - {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Loại giao dịch</label>
                    <select
                        value={filters.direction}
                        onChange={(e) => handleFilterChange('direction', e.target.value)}
                        className="input-field"
                    >
                        <option value="">Tất cả</option>
                        <option value="income">Thu</option>
                        <option value="expense">Chi</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                    <select
                        value={filters.status}
                        onChange={(e) => handleFilterChange('status', e.target.value)}
                        className="input-field"
                    >
                        <option value="">Tất cả</option>
                        <option value="new">Mới</option>
                        <option value="classified">Đã phân loại</option>
                        <option value="assigned">Đã gán</option>
                        <option value="reconciled">Đã đối soát</option>
                        <option value="locked">Đã khoá</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Từ ngày</label>
                    <input
                        type="date"
                        value={filters.from_date}
                        onChange={(e) => handleFilterChange('from_date', e.target.value)}
                        className="input-field"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Đến ngày</label>
                    <input
                        type="date"
                        value={filters.to_date}
                        onChange={(e) => handleFilterChange('to_date', e.target.value)}
                        className="input-field"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Số tiền tối thiểu</label>
                    <input
                        type="number"
                        value={filters.min_amount}
                        onChange={(e) => handleFilterChange('min_amount', e.target.value)}
                        className="input-field"
                        placeholder="0"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Số tiền tối đa</label>
                    <input
                        type="number"
                        value={filters.max_amount}
                        onChange={(e) => handleFilterChange('max_amount', e.target.value)}
                        className="input-field"
                        placeholder="Không giới hạn"
                    />
                </div>
            </div>
        </div>
    );
}









