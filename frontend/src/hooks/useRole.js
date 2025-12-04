import { useAuth } from '../contexts/AuthContext';

export function useRole() {
    const { user } = useAuth();

    const userRoles = user ? (Array.isArray(user.role) ? user.role : [user.role]) : [];

    const hasRole = (role) => {
        return userRoles.includes(role);
    };

    const hasAnyRole = (roles) => {
        return roles.some(role => userRoles.includes(role));
    };

    const hasAllRoles = (roles) => {
        return roles.every(role => userRoles.includes(role));
    };

    const isAdmin = () => hasRole('admin');
    const isAccountant = () => hasRole('accountant');
    const isProjectManager = () => hasRole('project_manager');
    const isViewer = () => hasRole('viewer');
    const isPartner = () => hasRole('partner');

    const canManageUsers = () => isAdmin();
    const canManageSettings = () => isAdmin();
    const canViewAuditLogs = () => hasAnyRole(['admin', 'accountant']);
    const canImportData = () => hasAnyRole(['admin', 'accountant']);
    const canManageRules = () => hasAnyRole(['admin', 'accountant']);
    const canViewReports = () => hasAnyRole(['admin', 'accountant', 'project_manager', 'viewer', 'partner']);
    const canViewTransactions = () => hasAnyRole(['admin', 'accountant', 'project_manager', 'viewer', 'partner']);
    const canViewProjects = () => hasAnyRole(['admin', 'accountant', 'project_manager', 'viewer', 'partner']);

    return {
        userRoles,
        hasRole,
        hasAnyRole,
        hasAllRoles,
        isAdmin,
        isAccountant,
        isProjectManager,
        isViewer,
        isPartner,
        canManageUsers,
        canManageSettings,
        canViewAuditLogs,
        canImportData,
        canManageRules,
        canViewReports,
        canViewTransactions,
        canViewProjects
    };
}


