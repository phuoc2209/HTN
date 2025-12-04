import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';
import ActionButtons from '../../components/shared/ActionButtons';

const rewardTypeMap = {
    employee_of_month: 'Nhân viên xuất sắc',
    performance_bonus: 'Thưởng hiệu suất',
    achievement_award: 'Thành tích',
    certificate: 'Chứng chỉ',
    other: 'Khác'
};

const Rewards = () => {
    const [rewards, setRewards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingReward, setEditingReward] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchRewards = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/hrms/rewards');
            setRewards(response.data || response);
        } catch (err) {
            console.error('Failed to fetch rewards:', err);
            setError(err.response?.data?.message || 'Không thể tải dữ liệu khen thưởng');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRewards();
    }, []);

    const handleCreate = async (data) => {
        try {
            await api.post('/hrms/rewards', data);
            setShowCreateModal(false);
            fetchRewards();
            alert('Tạo khen thưởng thành công!');
        } catch (error) {
            console.error('Error creating reward:', error);
            alert('Lỗi tạo khen thưởng!');
        }
    };

    const handleEdit = (reward) => {
        setEditingReward(reward);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/rewards/${editingReward.id}`, data);
            setShowEditModal(false);
            fetchRewards();
            alert('Cập nhật thành công!');
        } catch (error) {
            console.error('Error updating reward:', error);
            alert('Lỗi cập nhật!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/rewards/${deletingId}`);
            setShowDeleteModal(false);
            fetchRewards();
            alert('Xóa thành công!');
        } catch (error) {
            console.error('Error deleting reward:', error);
            alert('Lỗi xóa!');
        }
    };

    const rewardFields = [
        {
            name: 'rewardType', label: 'Loại', type: 'select', required: true, options: [
                { value: 'employee_of_month', label: 'Nhân viên xuất sắc' },
                { value: 'performance_bonus', label: 'Thưởng hiệu suất' },
                { value: 'achievement_award', label: 'Thành tích' },
                { value: 'certificate', label: 'Chứng chỉ' },
                { value: 'other', label: 'Khác' }
            ]
        },
        { name: 'title', label: 'Tiêu đề', type: 'text', required: true },
        { name: 'awardDate', label: 'Ngày trao', type: 'date', required: true },
        { name: 'monetaryValue', label: 'Giá trị', type: 'number' },
        { name: 'publicAnnouncement', label: 'Công bố', type: 'checkbox' },
        { name: 'description', label: 'Mô tả', type: 'textarea', fullWidth: true }
    ];

    const filteredRewards = useMemo(() => {
        if (!search.trim()) return rewards;
        const keyword = search.trim().toLowerCase();
        return rewards.filter(item => {
            const employeeName = item?.employee?.name?.toLowerCase() || '';
            const awarderName = item?.awarder?.name?.toLowerCase() || '';
            const title = item?.title?.toLowerCase() || '';
            const type = rewardTypeMap[item.rewardType]?.toLowerCase() || '';
            return (
                employeeName.includes(keyword) ||
                awarderName.includes(keyword) ||
                title.includes(keyword) ||
                type.includes(keyword)
            );
        });
    }, [rewards, search]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Khen thưởng & Công nhận</h1>
                    <p className="text-gray-500">Theo dõi các phần thưởng, vinh danh dành cho nhân viên.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-4 py-2 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white rounded-lg font-medium transition shadow-lg"
                    >
                        ➕ Tạo khen thưởng
                    </button>
                    <button
                        onClick={fetchRewards}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                    >
                        Tải lại
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
                <div className="mb-4">
                    <input
                        type="text"
                        placeholder="Tìm kiếm theo nhân viên, tiêu đề, loại thưởng..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-md"
                    />
                </div>

                {loading && (
                    <div className="py-10 text-center text-gray-500">Đang tải dữ liệu...</div>
                )}

                {error && !loading && (
                    <div className="py-4 text-red-600 text-sm">{error}</div>
                )}

                {!loading && !error && (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Nhân viên</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Loại khen thưởng</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Tiêu đề</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Ngày trao</th>
                                    <th className="px-4 py-3 text-right font-semibold text-gray-600">Giá trị</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Trạng thái lương</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Người trao</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Công bố</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Mô tả</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredRewards.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                                            Không có dữ liệu khen thưởng phù hợp.
                                        </td>
                                    </tr>
                                )}
                                {filteredRewards.map(reward => (
                                    <tr key={reward.id} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-900">{reward.employee?.name || '-'}</div>
                                            <div className="text-xs text-gray-500">{reward.employee?.email}</div>
                                        </td>
                                        <td className="px-4 py-3">{rewardTypeMap[reward.rewardType] || reward.rewardType}</td>
                                        <td className="px-4 py-3 font-medium text-gray-900">{reward.title}</td>
                                        <td className="px-4 py-3">{reward.awardDate ? new Date(reward.awardDate).toLocaleDateString('vi-VN') : '-'}</td>
                                        <td className="px-4 py-3 text-right text-blue-600 font-semibold">
                                            {reward.monetaryValue ? Number(reward.monetaryValue).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }) : '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            {reward.appliedToPayroll ? (
                                                <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-semibold">
                                                    ✅ Đã áp dụng
                                                </span>
                                            ) : reward.monetaryValue > 0 ? (
                                                <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-semibold">
                                                    ⏳ Chờ áp dụng
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                                                    Không ảnh hưởng
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">{reward.awarder?.name || '-'}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 inline-flex text-xs font-semibold rounded-full ${reward.publicAnnouncement ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                                {reward.publicAnnouncement ? 'Công bố' : 'Không công bố'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600 max-w-xs">
                                            {reward.description || '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <ActionButtons
                                                onEdit={() => handleEdit(reward)}
                                                onDelete={() => handleDeleteClick(reward.id)}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <EditModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSave={handleCreate}
                title="Tạo khen thưởng mới"
                data={{}}
                fields={[
                    { name: 'userId', label: 'ID Nhân viên', type: 'number', required: true },
                    ...rewardFields
                ]}
            />

            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdate}
                title="Sửa khen thưởng"
                data={editingReward}
                fields={rewardFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa khen thưởng"
                message="Bạn có chắc chắn muốn xóa?"
            />
        </div>
    );
};

export default Rewards;




