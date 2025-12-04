import React, { useEffect, useMemo, useState } from 'react';
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip
} from 'recharts';
import { api } from '../../lib/api';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';
import ActionButtons from '../../components/shared/ActionButtons';

const statusColors = {
    registered: 'bg-blue-100 text-blue-700',
    confirmed: 'bg-green-100 text-green-700',
    completed: 'bg-gray-200 text-gray-700',
    cancelled: 'bg-red-100 text-red-700'
};

const attendanceColors = {
    present: 'bg-green-100 text-green-700',
    absent: 'bg-red-100 text-red-700',
    partial: 'bg-yellow-100 text-yellow-700'
};

const TrainingEnrollments = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({ search: '', status: '' });
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showEvaluationModal, setShowEvaluationModal] = useState(false);
    const [editingEnrollment, setEditingEnrollment] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [evaluatingId, setEvaluatingId] = useState(null);

    const fetchEnrollments = async () => {
        try {
            setLoading(true);
            setError(null);
            const params = {};
            if (filters.status) params.enrollmentStatus = filters.status;
            const response = await api.get('/hrms/training-enrollments', { params });
            const data = response.data || response;
            setEnrollments(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to fetch training enrollments:', err);
            setError(err.response?.data?.message || 'Không thể tải dữ liệu đăng ký đào tạo');
            setEnrollments([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnrollments();
    }, [filters.status]);

    const handleEdit = (enrollment) => {
        setEditingEnrollment(enrollment);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/training-enrollments/${editingEnrollment.id}`, data);
            setShowEditModal(false);
            fetchEnrollments();
            alert('Cập nhật thành công!');
        } catch (error) {
            console.error('Error updating enrollment:', error);
            alert('Lỗi cập nhật!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/training-enrollments/${deletingId}`);
            setShowDeleteModal(false);
            fetchEnrollments();
            alert('Xóa thành công!');
        } catch (error) {
            console.error('Error deleting enrollment:', error);
            alert('Lỗi xóa!');
        }
    };

    const handleEvaluate = async (data) => {
        try {
            await api.post(`/hrms/training-enrollments/${evaluatingId}/evaluate`, data);
            setShowEvaluationModal(false);
            fetchEnrollments();
            alert('Đã gửi đánh giá!');
        } catch (error) {
            console.error('Error evaluating enrollment:', error);
            alert('Lỗi gửi đánh giá!');
        }
    };

    const enrollmentFields = [
        {
            name: 'enrollmentStatus', label: 'Trạng thái', type: 'select', options: [
                { value: 'enrolled', label: 'Đã đăng ký' },
                { value: 'in_progress', label: 'Đang học' },
                { value: 'completed', label: 'Hoàn thành' },
                { value: 'dropped', label: 'Bỏ học' }
            ]
        },
        { name: 'attendance', label: 'Điểm danh (%)', type: 'number' },
        { name: 'completionRate', label: 'Tỷ lệ hoàn thành (%)', type: 'number' },
        { name: 'assessmentScore', label: 'Điểm kiểm tra', type: 'number' }
    ];

    const evaluationFields = [
        { name: 'evaluationScore', label: 'Điểm đánh giá (0-5)', type: 'number', required: true },
        { name: 'feedback', label: 'Nhận xét', type: 'textarea', fullWidth: true },
        { name: 'completionCertificateUrl', label: 'URL chứng chỉ', type: 'text' }
    ];

    const filteredEnrollments = useMemo(() => {
        if (!filters.search.trim()) return enrollments;
        const keyword = filters.search.trim().toLowerCase();
        return enrollments.filter(item => {
            const employeeName = item?.employee?.name?.toLowerCase() || '';
            const programName = item?.program?.programName?.toLowerCase() || '';
            return employeeName.includes(keyword) || programName.includes(keyword);
        });
    }, [enrollments, filters.search]);

    const statusSummary = useMemo(() => {
        const counts = filteredEnrollments.reduce((acc, enrollment) => {
            acc[enrollment.enrollmentStatus] = (acc[enrollment.enrollmentStatus] || 0) + 1;
            return acc;
        }, {});
        return [
            { label: 'Đã đăng ký', value: counts.registered || 0, icon: '📝', gradient: 'from-blue-50 to-blue-100', color: '#3b82f6' },
            { label: 'Đã xác nhận', value: counts.confirmed || 0, icon: '✅', gradient: 'from-green-50 to-green-100', color: '#22c55e' },
            { label: 'Đã hoàn thành', value: counts.completed || 0, icon: '🎯', gradient: 'from-gray-50 to-gray-100', color: '#9ca3af' },
            { label: 'Đã hủy', value: counts.cancelled || 0, icon: '❌', gradient: 'from-rose-50 to-rose-100', color: '#ef4444' }
        ];
    }, [filteredEnrollments]);

    const attendanceSummary = useMemo(() => {
        const counts = filteredEnrollments.reduce((acc, enrollment) => {
            if (!enrollment.attendanceStatus) return acc;
            acc[enrollment.attendanceStatus] = (acc[enrollment.attendanceStatus] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).map(([name, value]) => ({
            name,
            value,
            color:
                name === 'present' ? '#22c55e' :
                    name === 'absent' ? '#ef4444' :
                        '#f59e0b'
        }));
    }, [filteredEnrollments]);

    return (
        <div className="p-6 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
                    🧑‍🏫 Trung tâm đăng ký đào tạo
                </h1>
                <p className="text-gray-500 text-lg">
                    Áp dụng giao diện dashboard mới: thẻ KPI trạng thái, biểu đồ donut và bảng dữ liệu đẹp mắt.
                </p>
            </div>

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex flex-col md:flex-row md:items-center gap-3 w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Tìm theo nhân viên, chương trình..."
                        value={filters.search}
                        onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                        className="w-full md:w-72 px-4 py-2 border border-gray-300 rounded-md"
                    />
                    <select
                        value={filters.status}
                        onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                        className="px-4 py-2 border border-gray-300 rounded-md"
                    >
                        <option value="">Tất cả trạng thái</option>
                        <option value="registered">Đã đăng ký</option>
                        <option value="confirmed">Đã xác nhận</option>
                        <option value="completed">Đã hoàn thành</option>
                        <option value="cancelled">Đã hủy</option>
                    </select>
                    <button
                        onClick={fetchEnrollments}
                        className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md"
                    >
                        Tải lại
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statusSummary.map((card) => (
                    <div key={card.label} className={`card p-5 bg-gradient-to-br ${card.gradient} border border-white shadow-lg`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">{card.label}</p>
                                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                            </div>
                            <span className="text-2xl">{card.icon}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card p-6">
                {loading && (
                    <div className="py-10 text-center text-gray-500">Đang tải dữ liệu...</div>
                )}

                {error && !loading && (
                    <div className="py-4 px-4 text-red-600 text-sm">{error}</div>
                )}

                {!loading && !error && (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Nhân viên</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Chương trình</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Trạng thái</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Điểm danh</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Điểm đánh giá</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredEnrollments.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                                            Không có đăng ký phù hợp.
                                        </td>
                                    </tr>
                                )}
                                {filteredEnrollments.map(enrollment => (
                                    <tr key={enrollment.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-900">{enrollment.user?.name || '-'}</div>
                                            <div className="text-xs text-gray-500">{enrollment.user?.email}</div>
                                        </td>
                                        <td className="px-4 py-3">{enrollment.trainingProgram?.programName || '-'}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 inline-flex text-xs font-semibold rounded-full ${statusColors[enrollment.enrollmentStatus] || 'bg-gray-100 text-gray-700'}`}>
                                                {enrollment.enrollmentStatus}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">{enrollment.attendance ? `${enrollment.attendance}%` : '-'}</td>
                                        <td className="px-4 py-3">{enrollment.evaluationScore || '-'}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <ActionButtons
                                                    onEdit={() => handleEdit(enrollment)}
                                                    onDelete={() => handleDeleteClick(enrollment.id)}
                                                />
                                                {enrollment.enrollmentStatus === 'completed' && !enrollment.evaluationScore && (
                                                    <button
                                                        onClick={() => {
                                                            setEvaluatingId(enrollment.id);
                                                            setShowEvaluationModal(true);
                                                        }}
                                                        className="px-2 py-1 text-xs text-purple-600 hover:bg-purple-50 rounded"
                                                    >
                                                        Đánh giá
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdate}
                title="Sửa đăng ký đào tạo"
                data={editingEnrollment}
                fields={enrollmentFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa đăng ký"
                message="Bạn có chắc chắn muốn xóa đăng ký này?"
            />

            <EditModal
                isOpen={showEvaluationModal}
                onClose={() => setShowEvaluationModal(false)}
                onSave={handleEvaluate}
                title="Đánh giá sau đào tạo"
                data={{}}
                fields={evaluationFields}
            />
        </div>
    );
};

export default TrainingEnrollments;
