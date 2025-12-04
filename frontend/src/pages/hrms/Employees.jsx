import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from 'recharts';
import { api } from '../../lib/api';
import DeleteConfirmModal from '../../components/shared/DeleteConfirmModal';
import EditModal from '../../components/shared/EditModal';
import ActionButtons from '../../components/shared/ActionButtons';
import EmployeeProfileModal from '../../components/hrms/EmployeeProfileModal';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [departments, setDepartments] = useState([]);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newEmployee, setNewEmployee] = useState({
        name: '',
        email: '',
        password: '',
        employee_code: '',
        department_id: '',
        position: '',
        employment_status: 'probation'
    });
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchEmployees();
        fetchDepartments();
    }, []);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const response = await api.get('/hrms/employees');
            const data = response.data || response;
            setEmployees(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching employees:', error);
            setEmployees([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const response = await api.get('/departments');
            const data = response.data || response;
            setDepartments(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching departments:', error);
            setDepartments([]);
        }
    };

    const handleEdit = (employee) => {
        setEditingEmployee(employee);
        setShowEditModal(true);
    };

    const handleUpdate = async (data) => {
        try {
            await api.put(`/hrms/employees/${editingEmployee.id}`, data);
            setShowEditModal(false);
            fetchEmployees();
            alert('Cập nhật nhân viên thành công!');
        } catch (error) {
            console.error('Error updating employee:', error);
            alert('Lỗi cập nhật nhân viên!');
        }
    };

    const handleDeleteClick = (id) => {
        setDeletingId(id);
        setShowDeleteModal(true);
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/hrms/employees/${deletingId}`);
            setShowDeleteModal(false);
            fetchEmployees();
            alert('Xóa nhân viên thành công!');
        } catch (error) {
            console.error('Error deleting employee:', error);
            alert('Lỗi xóa nhân viên!');
        }
    };

    const handleViewProfile = (employeeId) => {
        setSelectedEmployeeId(employeeId);
        setShowProfileModal(true);
    };

    const handleStatusChange = async (employeeId, newStatus) => {
        try {
            await api.patch(`/hrms/employees/${employeeId}/status`, {
                employment_status: newStatus
            });
            fetchEmployees();
            alert('Cập nhật trạng thái thành công!');
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Lỗi cập nhật trạng thái!');
        }
    };

    const employeeFields = [
        { name: 'name', label: 'Họ và tên', type: 'text', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'employee_code', label: 'Mã nhân viên', type: 'text' },
        { name: 'department_id', label: 'Phòng ban', type: 'select', options: departments.map(d => ({ value: d.id, label: d.name })) },
        { name: 'position', label: 'Chức danh', type: 'text' },
        {
            name: 'employment_status', label: 'Trạng thái', type: 'select', options: [
                { value: 'probation', label: 'Thử việc' },
                { value: 'active', label: 'Đang làm việc' },
                { value: 'on_leave', label: 'Tạm nghỉ' },
                { value: 'resigned', label: 'Nghỉ việc' }
            ]
        }
    ];

    const filteredEmployees = useMemo(() => {
        return employees.filter(emp => {
            const search = searchTerm.trim().toLowerCase();
            const matchesSearch = !search ||
                emp.name?.toLowerCase().includes(search) ||
                emp.email?.toLowerCase().includes(search) ||
                emp.employee_code?.toLowerCase().includes(search);
            const matchesDepartment = !filterDepartment || emp.department_id === parseInt(filterDepartment, 10);
            return matchesSearch && matchesDepartment;
        });
    }, [employees, searchTerm, filterDepartment]);

    const statusCards = useMemo(() => {
        const counts = employees.reduce((acc, emp) => {
            acc[emp.employment_status || 'unknown'] = (acc[emp.employment_status || 'unknown'] || 0) + 1;
            return acc;
        }, {});
        return [
            { label: 'Đang làm', value: counts.active || 0, gradient: 'from-green-50 to-green-100', icon: '✅' },
            { label: 'Thử việc', value: counts.probation || 0, gradient: 'from-yellow-50 to-yellow-100', icon: '🧪' },
            { label: 'Tạm nghỉ', value: counts.on_leave || 0, gradient: 'from-blue-50 to-blue-100', icon: '🌤️' },
            { label: 'Nghỉ việc', value: counts.resigned || 0, gradient: 'from-rose-50 to-rose-100', icon: '🚪' }
        ];
    }, [employees]);

    const statusDistribution = useMemo(() => {
        const counts = employees.reduce((acc, emp) => {
            const key = emp.employment_status || 'Khác';
            acc[key] = (acc[key] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).map(([name, value]) => ({
            name,
            value,
            color:
                name === 'active' ? '#22c55e' :
                    name === 'probation' ? '#f97316' :
                        name === 'on_leave' ? '#3b82f6' :
                            '#ef4444'
        }));
    }, [employees]);

    const departmentDistribution = useMemo(() => {
        const counts = employees.reduce((acc, emp) => {
            const key = emp.department?.name || 'Chưa phân bổ';
            acc[key] = (acc[key] || 0) + 1;
            return acc;
        }, {});
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [employees]);

    if (loading) {
        return <div className="p-6 text-gray-600">Đang tải dữ liệu nhân sự...</div>;
    }

    return (
        <div className="p-6 space-y-8">
            <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            👥 Quản lý hồ sơ nhân viên
                        </h1>
                        <p className="text-gray-500">Đồng bộ bố cục dashboard với module giao dịch, tập trung vào số liệu và biểu đồ.</p>
                    </div>
                    <button
                        onClick={() => setShowCreateForm((prev) => !prev)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
                    >
                        {showCreateForm ? 'Đóng' : 'Thêm nhân viên'}
                    </button>
                </div>

                {showCreateForm && (
                    <form
                        className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 bg-gray-50 p-4 rounded-lg"
                        onSubmit={async (event) => {
                            event.preventDefault();
                            try {
                                await api.post('/hrms/employees', {
                                    ...newEmployee,
                                    department_id: newEmployee.department_id || null
                                });
                                setNewEmployee({
                                    name: '',
                                    email: '',
                                    password: '',
                                    employee_code: '',
                                    department_id: '',
                                    position: '',
                                    employment_status: 'probation'
                                });
                                setShowCreateForm(false);
                                fetchEmployees();
                            } catch (error) {
                                console.error('Failed to create employee:', error);
                            }
                        }}
                    >
                        <input
                            required
                            placeholder="Họ và tên"
                            value={newEmployee.name}
                            onChange={(e) => setNewEmployee((prev) => ({ ...prev, name: e.target.value }))}
                            className="px-3 py-2 border rounded-md"
                        />
                        <input
                            required
                            type="email"
                            placeholder="Email"
                            value={newEmployee.email}
                            onChange={(e) => setNewEmployee((prev) => ({ ...prev, email: e.target.value }))}
                            className="px-3 py-2 border rounded-md"
                        />
                        <input
                            required
                            type="password"
                            placeholder="Mật khẩu tạm"
                            value={newEmployee.password}
                            onChange={(e) => setNewEmployee((prev) => ({ ...prev, password: e.target.value }))}
                            className="px-3 py-2 border rounded-md"
                        />
                        <input
                            placeholder="Mã nhân viên"
                            value={newEmployee.employee_code}
                            onChange={(e) => setNewEmployee((prev) => ({ ...prev, employee_code: e.target.value }))}
                            className="px-3 py-2 border rounded-md"
                        />
                        <select
                            value={newEmployee.department_id}
                            onChange={(e) => setNewEmployee((prev) => ({ ...prev, department_id: e.target.value }))}
                            className="px-3 py-2 border rounded-md"
                        >
                            <option value="">Phòng ban</option>
                            {departments.map((dept) => (
                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                            ))}
                        </select>
                        <input
                            placeholder="Chức danh"
                            value={newEmployee.position}
                            onChange={(e) => setNewEmployee((prev) => ({ ...prev, position: e.target.value }))}
                            className="px-3 py-2 border rounded-md"
                        />
                        <select
                            value={newEmployee.employment_status}
                            onChange={(e) => setNewEmployee((prev) => ({ ...prev, employment_status: e.target.value }))}
                            className="px-3 py-2 border rounded-md"
                        >
                            <option value="probation">Thử việc</option>
                            <option value="active">Đang làm việc</option>
                            <option value="on_leave">Tạm nghỉ</option>
                            <option value="resigned">Nghỉ việc</option>
                        </select>
                        <div className="md:col-span-3 text-right">
                            <button
                                type="submit"
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md"
                            >
                                Lưu nhân viên
                            </button>
                        </div>
                    </form>
                )}

                <div className="mb-6 flex flex-col md:flex-row gap-4">
                    <input
                        type="text"
                        placeholder="Tìm kiếm theo tên, email, mã nhân viên..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-md"
                    />
                    <select
                        value={filterDepartment}
                        onChange={(e) => setFilterDepartment(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-md"
                    >
                        <option value="">Tất cả phòng ban</option>
                        {departments.map(dept => (
                            <option key={dept.id} value={dept.id}>{dept.name}</option>
                        ))}
                    </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {statusCards.map((card) => (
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

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
                    <div className="card p-6 xl:col-span-2">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Phân bổ phòng ban</h3>
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={departmentDistribution} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="name" angle={-25} textAnchor="end" height={80} stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }} />
                                <Bar dataKey="value" fill="url(#deptGradient)" radius={[8, 8, 0, 0]} />
                                <defs>
                                    <linearGradient id="deptGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.9} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="card p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Phân bổ trạng thái</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={statusDistribution}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={90}
                                    paddingAngle={3}
                                >
                                    {statusDistribution.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(15,23,42,0.1)' }} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="mt-4 space-y-2">
                            {statusDistribution.map((item) => (
                                <div key={item.name} className="flex items-center justify-between text-sm">
                                    <div className="flex items-center space-x-2">
                                        <span className="inline-block w-3 h-3 rounded-full" style={{ background: item.color }}></span>
                                        <span>{item.name}</span>
                                    </div>
                                    <span className="font-semibold text-gray-900">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Mã NV</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tên</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Phòng ban</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Chức danh</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Trạng thái</th>
                                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {filteredEmployees.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-4 py-4 text-center text-gray-500">
                                        Không tìm thấy nhân viên phù hợp.
                                    </td>
                                </tr>
                            )}
                            {filteredEmployees.map(emp => (
                                <tr key={emp.id} className="hover:bg-gray-50 transition">
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{emp.employee_code || 'N/A'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{emp.name}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{emp.email}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{emp.department?.name || 'N/A'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{emp.position || 'N/A'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <select
                                            value={emp.employment_status || 'active'}
                                            onChange={(e) => handleStatusChange(emp.id, e.target.value)}
                                            className="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        >
                                            <option value="probation">🧪 Thử việc</option>
                                            <option value="active">✅ Đang làm</option>
                                            <option value="on_leave">🌤️ Tạm nghỉ</option>
                                            <option value="resigned">🚪 Nghỉ việc</option>
                                        </select>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleViewProfile(emp.id)}
                                                className="px-2 py-1 text-xs bg-indigo-100 text-indigo-700 hover:bg-indigo-200 rounded transition"
                                            >
                                                👁️ Xem
                                            </button>
                                            <ActionButtons
                                                onEdit={() => handleEdit(emp)}
                                                onDelete={() => handleDeleteClick(emp.id)}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <EmployeeProfileModal
                isOpen={showProfileModal}
                onClose={() => setShowProfileModal(false)}
                employeeId={selectedEmployeeId}
            />

            <EditModal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                onSave={handleUpdate}
                title="Sửa thông tin nhân viên"
                data={editingEmployee}
                fields={employeeFields}
            />

            <DeleteConfirmModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title="Xóa nhân viên"
                message="Bạn có chắc chắn muốn xóa nhân viên này? Hành động này không thể hoàn tác."
            />
        </div >
    );
};

export default Employees;
