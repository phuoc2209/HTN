import React, { useState, useEffect } from 'react';
import { Card, Tabs, message } from 'antd';
import { SettingOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { api } from '../../lib/api';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';

const { TabPane } = Tabs;

const AttendanceConfig = () => {
    const [loading, setLoading] = useState(false);
    const [configData, setConfigData] = useState({
        workHours: {
            startTime: '08:00',
            endTime: '17:00',
            workingDays: [1, 2, 3, 4, 5],
            overtimeRate: 1.5
        },
        general: {
            lateThreshold: 15,
            earlyLeaveThreshold: 15,
            autoApproveOvertime: false
        }
    });
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [editingConfig, setEditingConfig] = useState(null);
    const [deletingKey, setDeletingKey] = useState(null);

    useEffect(() => {
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        try {
            setLoading(true);
        } catch (error) {
            console.error('Lỗi khi tải cấu hình:', error);
            message.error('Không thể tải cấu hình');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveConfig = async (key, data) => {
        try {
            setLoading(true);
            setConfigData(prev => ({
                ...prev,
                [key]: { ...prev[key], ...data }
            }));
            message.success('Đã lưu cấu hình thành công');
        } catch (error) {
            console.error('Lỗi khi lưu cấu hình:', error);
            message.error('Không thể lưu cấu hình');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (key, data) => {
        setEditingConfig({ key, ...data });
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await handleSaveConfig(editingConfig.key, data);
            setShowEditModal(false);
        } catch (error) {
            console.error('Lỗi cập nhật:', error);
        }
    };

    const handleDeleteClick = (key) => {
        setDeletingKey(key);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            setShowDeleteModal(false);
            alert('Xóa cấu hình thành công!');
        } catch (error) {
            console.error('Lỗi xóa:', error);
        }
    };

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-6">Cấu Hình Chấm Công</h1>

            <Card loading={loading}>
                <Tabs defaultActiveKey="workHours">
                    <TabPane
                        tab={
                            <span>
                                <ClockCircleOutlined />
                                Giờ Làm Việc
                            </span>
                        }
                        key="workHours"
                    >
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-medium mb-2">Giờ bắt đầu làm việc</h3>
                                <input
                                    type="time"
                                    value={configData.workHours.startTime}
                                    onChange={(e) =>
                                        handleSaveConfig('workHours', { startTime: e.target.value })
                                    }
                                    className="border p-2 rounded"
                                />
                            </div>
                            <div>
                                <h3 className="font-medium mb-2">Giờ kết thúc làm việc</h3>
                                <input
                                    type="time"
                                    value={configData.workHours.endTime}
                                    onChange={(e) =>
                                        handleSaveConfig('workHours', { endTime: e.target.value })
                                    }
                                    className="border p-2 rounded"
                                />
                            </div>
                            <div>
                                <h3 className="font-medium mb-2">Tỷ lệ tăng ca</h3>
                                <div className="flex items-center">
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="1"
                                        value={configData.workHours.overtimeRate}
                                        onChange={(e) =>
                                            handleSaveConfig('workHours', {
                                                overtimeRate: parseFloat(e.target.value)
                                            })
                                        }
                                        className="border p-2 rounded w-24"
                                    />
                                    <span className="ml-2">lần lương cơ bản</span>
                                </div>
                            </div>
                        </div>
                    </TabPane>

                    <TabPane
                        tab={
                            <span>
                                <SettingOutlined />
                                Cài Đặt Chung
                            </span>
                        }
                        key="general"
                    >
                        <div className="space-y-4">
                            <div>
                                <h3 className="font-medium mb-2">Ngưỡng đi muộn (phút)</h3>
                                <input
                                    type="number"
                                    min="0"
                                    value={configData.general.lateThreshold}
                                    onChange={(e) =>
                                        handleSaveConfig('general', {
                                            lateThreshold: parseInt(e.target.value)
                                        })
                                    }
                                    className="border p-2 rounded w-24"
                                />
                            </div>
                            <div>
                                <h3 className="font-medium mb-2">Ngưỡng về sớm (phút)</h3>
                                <input
                                    type="number"
                                    min="0"
                                    value={configData.general.earlyLeaveThreshold}
                                    onChange={(e) =>
                                        handleSaveConfig('general', {
                                            earlyLeaveThreshold: parseInt(e.target.value)
                                        })
                                    }
                                    className="border p-2 rounded w-24"
                                />
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="autoApproveOvertime"
                                    checked={configData.general.autoApproveOvertime}
                                    onChange={(e) =>
                                        handleSaveConfig('general', {
                                            autoApproveOvertime: e.target.checked
                                        })
                                    }
                                    className="h-4 w-4 text-blue-600 rounded"
                                />
                                <label htmlFor="autoApproveOvertime" className="ml-2">
                                    Tự động phê duyệt làm thêm giờ
                                </label>
                            </div>
                        </div>
                    </TabPane>
                </Tabs>
            </Card>

            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdate}
                title="Sửa cấu hình"
                data={editingConfig}
                fields={[]}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa cấu hình"
                message="Bạn có chắc chắn muốn reset cấu hình này?"
            />
        </div>
    );
};

export default AttendanceConfig;