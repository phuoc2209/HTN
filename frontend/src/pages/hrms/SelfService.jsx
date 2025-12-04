import React, { useState } from 'react';
import SelfServiceForm from '../../components/attendance/SelfServiceForm';
import { useAuth } from '../../contexts/AuthContext';
import { usePayroll } from '../../hooks/usePayroll';
import EditModal from '../../components/shared/EditModal';

const SelfService = () => {
    const { user } = useAuth();
    const { getPersonalPayslip } = usePayroll();
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingProfile, setEditingProfile] = useState(null);

    const handleUpdateProfile = async (formData) => {
        try {
            // Logic cập nhật profile
            console.log('Cập nhật profile:', formData);
        } catch (error) {
            console.error('Lỗi cập nhật profile:', error);
        }
    };

    const handleDownloadPayslip = async (data) => {
        try {
            await getPersonalPayslip(data.month, data.year);
        } catch (error) {
            console.error('Lỗi tải payslip:', error);
        }
    };

    const handleEditProfile = () => {
        setEditingProfile(user);
        setShowEditModal(true);
    };

    const handleUpdateProfileModal = async (data) => {
        try {
            await handleUpdateProfile(data);
            setShowEditModal(false);
            alert('Cập nhật thành công!');
        } catch (error) {
            console.error('Lỗi cập nhật:', error);
            alert('Lỗi cập nhật!');
        }
    };

    const profileFields = [
        { name: 'name', label: 'Họ tên', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'phone', label: 'Số điện thoại', type: 'text' },
        { name: 'address', label: 'Địa chỉ', type: 'textarea', fullWidth: true }
    ];

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">Self Service Portal</h1>

                <SelfServiceForm
                    user={user}
                    onUpdateProfile={handleUpdateProfile}
                    onDownloadPayslip={handleDownloadPayslip}
                />
            </div>

            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdateProfileModal}
                title="Sửa thông tin cá nhân"
                data={editingProfile}
                fields={profileFields}
            />
        </div>
    );
};

export default SelfService;
