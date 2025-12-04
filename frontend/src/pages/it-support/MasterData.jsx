import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';

const MasterData = () => {
    const [activeTab, setActiveTab] = useState('categories');
    const [categories, setCategories] = useState([]);
    const [teams, setTeams] = useState([]);
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        if (activeTab === 'categories') fetchCategories();
        else if (activeTab === 'teams') fetchTeams();
        else if (activeTab === 'devices') fetchDevices();
    }, [activeTab]);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const response = await api.get('/it-support/categories');
            setCategories(response.data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTeams = async () => {
        try {
            setLoading(true);
            const response = await api.get('/it-support/teams');
            setTeams(response.data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDevices = async () => {
        try {
            setLoading(true);
            const response = await api.get('/it-support/devices');
            setDevices(response.data);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setEditingItem(null);
        setFormData({});
        setShowModal(true);
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData(item);
        setShowModal(true);
    };

    const handleSave = async () => {
        try {
            const endpoints = {
                categories: '/it-support/categories',
                teams: '/it-support/teams',
                devices: '/it-support/devices'
            };

            if (editingItem) {
                await api.put(`${endpoints[activeTab]}/${editingItem.id}`, formData);
            } else {
                await api.post(endpoints[activeTab], formData);
            }

            setShowModal(false);
            if (activeTab === 'categories') fetchCategories();
            else if (activeTab === 'teams') fetchTeams();
            else fetchDevices();
        } catch (error) {
            console.error('Error:', error);
            alert('Không thể lưu dữ liệu');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Bạn có chắc muốn xóa?')) return;

        try {
            const endpoints = {
                categories: '/it-support/categories',
                teams: '/it-support/teams',
                devices: '/it-support/devices'
            };

            await api.delete(`${endpoints[activeTab]}/${id}`);

            if (activeTab === 'categories') fetchCategories();
            else if (activeTab === 'teams') fetchTeams();
            else fetchDevices();
        } catch (error) {
            console.error('Error:', error);
            alert('Không thể xóa');
        }
    };

    const tabs = [
        { id: 'categories', label: 'Danh Mục', icon: '📁' },
        { id: 'teams', label: 'IT Teams', icon: '👥' },
        { id: 'devices', label: 'Thiết Bị', icon: '💻' }
    ];

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                    <span>📋</span>
                    Master Data
                </h1>
                <p className="text-gray-600 mt-1">Quản lý danh mục, teams và thiết bị</p>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-sm mb-6">
                <div className="border-b border-gray-200">
                    <nav className="flex -mb-px">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                <span className="mr-2">{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="p-6">
                    {/* Action Button */}
                    <div className="mb-4">
                        <button
                            onClick={handleCreate}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
                        >
                            <span>➕</span>
                            Thêm mới
                        </button>
                    </div>

                    {/* Table */}
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {activeTab === 'categories' && (
                                            <>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tên</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mô tả</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SLA (giờ)</th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                                            </>
                                        )}
                                        {activeTab === 'teams' && (
                                            <>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tên Team</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mô tả</th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                                            </>
                                        )}
                                        {activeTab === 'devices' && (
                                            <>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tên thiết bị</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loại</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Serial</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Người dùng</th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Thao tác</th>
                                            </>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {activeTab === 'categories' && categories.map(item => (
                                        <tr key={item.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{item.description}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.sla_hours}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-900 mr-4">Sửa</button>
                                                <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-900">Xóa</button>
                                            </td>
                                        </tr>
                                    ))}
                                    {activeTab === 'teams' && teams.map(item => (
                                        <tr key={item.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.team_name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{item.description}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-900 mr-4">Sửa</button>
                                                <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-900">Xóa</button>
                                            </td>
                                        </tr>
                                    ))}
                                    {activeTab === 'devices' && devices.map(item => (
                                        <tr key={item.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.device_name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.device_type}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.serial_number}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.assignedUser?.name || '-'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-900 mr-4">Sửa</button>
                                                <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-900">Xóa</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                        <div className="p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                {editingItem ? 'Chỉnh sửa' : 'Thêm mới'}
                            </h3>
                            <div className="space-y-4">
                                {activeTab === 'categories' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Tên</label>
                                            <input
                                                type="text"
                                                value={formData.name || ''}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                                            <textarea
                                                value={formData.description || ''}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                rows="3"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">SLA (giờ)</label>
                                            <input
                                                type="number"
                                                value={formData.sla_hours || ''}
                                                onChange={(e) => setFormData({ ...formData, sla_hours: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                    </>
                                )}
                                {activeTab === 'teams' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Tên Team</label>
                                            <input
                                                type="text"
                                                value={formData.team_name || ''}
                                                onChange={(e) => setFormData({ ...formData, team_name: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                                            <textarea
                                                value={formData.description || ''}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                rows="3"
                                            />
                                        </div>
                                    </>
                                )}
                                {activeTab === 'devices' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Tên thiết bị</label>
                                            <input
                                                type="text"
                                                value={formData.device_name || ''}
                                                onChange={(e) => setFormData({ ...formData, device_name: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Loại</label>
                                            <input
                                                type="text"
                                                value={formData.device_type || ''}
                                                onChange={(e) => setFormData({ ...formData, device_type: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Serial Number</label>
                                            <input
                                                type="text"
                                                value={formData.serial_number || ''}
                                                onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                    </>
                                )}
                            </div>
                            <div className="mt-6 flex gap-3">
                                <button
                                    onClick={handleSave}
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                >
                                    Lưu
                                </button>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                                >
                                    Hủy
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MasterData;
