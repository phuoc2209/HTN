import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoginPage from '../pages/transactions/Login';
import ForgotPasswordPage from '../pages/transactions/ForgotPassword';
import Dashboard from '../pages/transactions/Dashboard';
import Transactions from '../pages/transactions/Transactions';
import Projects from '../pages/transactions/Projects';
import ProjectDetail from '../pages/transactions/ProjectDetail';
import Import from '../pages/transactions/Import';
import Reports from '../pages/transactions/Reports';
import Users from '../pages/transactions/Users';
import AuditLogs from '../pages/transactions/AuditLogs';
import Settings from '../pages/transactions/Settings';
import Rules from '../pages/transactions/Rules';
import TransactionDetail from '../pages/transactions/TransactionDetail';
import NotFound from '../pages/transactions/NotFound';
import Layout from '../components/shared/Layout';
import AccessDenied from '../components/shared/AccessDenied';

// HRMS module imports
import Attendance from '../pages/hrms/Attendance';
import ShiftManagement from '../pages/hrms/ShiftManagement';
import ApprovalDashboard from '../pages/hrms/ApprovalDashboard';
import Leaves from '../pages/hrms/Leaves';
import Payroll from '../pages/hrms/Payroll';
import Compliance from '../pages/hrms/Compliance';
import SelfService from '../pages/hrms/SelfService';
import AttendanceReports from '../pages/hrms/Reports';
import Config from '../pages/hrms/Config';
import Employees from '../pages/hrms/Employees';
import SalaryAdjustments from '../pages/hrms/SalaryAdjustments';
import Rewards from '../pages/hrms/Rewards';
import DisciplinaryActions from '../pages/hrms/DisciplinaryActions';
import Holidays from '../pages/hrms/Holidays';
import TrainingPrograms from '../pages/hrms/TrainingPrograms';
import TrainingEnrollments from '../pages/hrms/TrainingEnrollments';
import Contracts from '../pages/hrms/Contracts';
import Insurance from '../pages/hrms/Insurance';
import HrPermissions from '../pages/hrms/Permissions';
import HrmsReports from '../pages/hrms/Reports';

// IT Support module imports
import Tickets from '../pages/it-support/Tickets';
import ITReports from '../pages/it-support/Reports';
import MasterData from '../pages/it-support/MasterData';
import KnowledgeBase from '../pages/it-support/KnowledgeBase';
import Permissions from '../pages/it-support/Permissions';
import ITNotifications from '../pages/it-support/Notifications';

function ProtectedRoute({ children, roles = [] }) {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading && !isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/auth/login" replace />;
    }

    const userRoles = Array.isArray(user?.role) ? user.role : [user?.role];
    if (userRoles.includes('partner')) {
        const allowedPaths = ['/', '/transactions', '/projects', '/reports'];
        const currentPath = window.location.pathname;

        if (!allowedPaths.some(path => currentPath.startsWith(path))) {
            return (
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">Không có quyền truy cập</h1>
                        <p className="text-gray-600">Bạn chỉ có thể xem dữ liệu liên quan đến đối tác của mình.</p>
                    </div>
                </div>
            );
        }
    }

    if (userRoles.includes('employee')) {
        const allowedPaths = ['/', '/hrms/attendance', '/hrms/leaves', '/hrms/self-service'];
        const currentPath = window.location.pathname;

        if (!allowedPaths.some(path => currentPath.startsWith(path))) {
            return (
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">Không có quyền truy cập</h1>
                        <p className="text-gray-600">Bạn chỉ có thể truy cập các tính năng chấm công.</p>
                    </div>
                </div>
            );
        }
    }

    if (roles.length > 0 && user) {
        const hasRequiredRole = roles.some(requiredRole => userRoles.includes(requiredRole));
        if (!hasRequiredRole) {
            return <AccessDenied />;
        }
    }

    return children;
}

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />

            <Route path="/" element={
                <ProtectedRoute>
                    <Layout>
                        <Dashboard />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/transactions" element={
                <ProtectedRoute roles={['admin', 'accountant', 'project_manager', 'viewer', 'partner']}>
                    <Layout>
                        <Transactions />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/projects" element={
                <ProtectedRoute roles={['admin', 'accountant', 'project_manager', 'viewer', 'partner']}>
                    <Layout>
                        <Projects />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/projects/:id" element={
                <ProtectedRoute roles={['admin', 'accountant', 'project_manager', 'viewer', 'partner']}>
                    <Layout>
                        <ProjectDetail />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/import" element={
                <ProtectedRoute roles={['admin', 'accountant']}>
                    <Layout>
                        <Import />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/reports" element={
                <ProtectedRoute roles={['admin', 'accountant', 'project_manager', 'viewer', 'partner']}>
                    <Layout>
                        <Reports />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/users" element={
                <ProtectedRoute roles={['admin']}>
                    <Layout>
                        <Users />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/audit-logs" element={
                <ProtectedRoute roles={['admin', 'accountant']}>
                    <Layout>
                        <AuditLogs />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/transactions/:id" element={
                <ProtectedRoute roles={['admin', 'accountant', 'project_manager', 'viewer', 'partner']}>
                    <Layout>
                        <TransactionDetail />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/settings" element={
                <ProtectedRoute roles={['admin']}>
                    <Layout>
                        <Settings />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/rules" element={
                <ProtectedRoute roles={['admin', 'accountant']}>
                    <Layout>
                        <Rules />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/shifts" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager']}>
                    <Layout>
                        <ShiftManagement />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/approvals" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager']}>
                    <Layout>
                        <ApprovalDashboard />
                    </Layout>
                </ProtectedRoute>
            } />

            {/* IT Support Routes */}
            <Route path="/it-support/tickets" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager', 'employee', 'technician']}>
                    <Layout>
                        <Tickets />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/it-support/reports" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager', 'technician']}>
                    <Layout>
                        <ITReports />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/it-support/master-data" element={
                <ProtectedRoute roles={['admin', 'technician']}>
                    <Layout>
                        <MasterData />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/it-support/knowledge-base" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager', 'employee', 'technician']}>
                    <Layout>
                        <KnowledgeBase />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/it-support/permissions" element={
                <ProtectedRoute roles={['admin']}>
                    <Layout>
                        <Permissions />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/it-support/notifications" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager', 'employee', 'technician']}>
                    <Layout>
                        <ITNotifications />
                    </Layout>
                </ProtectedRoute>
            } />

            {/* HRMS Core Routes */}
            <Route path="/hrms/attendance" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager', 'employee']}>
                    <Layout>
                        <Attendance />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/leaves" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager', 'employee']}>
                    <Layout>
                        <Leaves />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/self-service" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager', 'employee']}>
                    <Layout>
                        <SelfService />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/payroll" element={
                <ProtectedRoute roles={['admin', 'hr', 'accountant']}>
                    <Layout>
                        <Payroll />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/compliance" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager']}>
                    <Layout>
                        <Compliance />
                    </Layout>
                </ProtectedRoute>
            } />



            <Route path="/hrms/reports" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager', 'accountant']}>
                    <Layout>
                        <AttendanceReports />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/config" element={
                <ProtectedRoute roles={['admin', 'hr']}>
                    <Layout>
                        <Config />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/employees" element={
                <ProtectedRoute roles={['admin', 'hr']}>
                    <Layout>
                        <Employees />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/salary-adjustments" element={
                <ProtectedRoute roles={['admin', 'hr', 'accountant']}>
                    <Layout>
                        <SalaryAdjustments />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/disciplinary-actions" element={
                <ProtectedRoute roles={['admin', 'hr']}>
                    <Layout>
                        <DisciplinaryActions />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/rewards" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager']}>
                    <Layout>
                        <Rewards />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/insurance" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager']}>
                    <Layout>
                        <Insurance />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/holidays" element={
                <ProtectedRoute roles={['admin', 'hr']}>
                    <Layout>
                        <Holidays />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/training-programs" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager']}>
                    <Layout>
                        <TrainingPrograms />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/training-enrollments" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager']}>
                    <Layout>
                        <TrainingEnrollments />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/contracts" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager']}>
                    <Layout>
                        <Contracts />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/insurance" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager']}>
                    <Layout>
                        <Insurance />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/permissions" element={
                <ProtectedRoute roles={['admin', 'hr']}>
                    <Layout>
                        <HrPermissions />
                    </Layout>
                </ProtectedRoute>
            } />

            <Route path="/hrms/analytics" element={
                <ProtectedRoute roles={['admin', 'hr', 'manager', 'accountant']}>
                    <Layout>
                        <HrmsReports />
                    </Layout>
                </ProtectedRoute>
            } />



            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}
