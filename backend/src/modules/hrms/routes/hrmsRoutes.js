const express = require('express');
const { requireRole } = require('../../../middlewares/authMiddleware');

module.exports = (models, controllers) => {
    const router = express.Router();

    // Employee profiles
    router.get('/employees', requireRole(['admin', 'hr', 'manager']), controllers.employees.listEmployees);
    router.post('/employees', requireRole(['admin', 'hr']), controllers.employees.createEmployee);
    router.get('/employees/:id', controllers.employees.getEmployeeById);
    router.put('/employees/:id', requireRole(['admin', 'hr']), controllers.employees.updateEmployee);
    router.patch('/employees/:id/status', requireRole(['admin', 'hr']), controllers.employees.updateEmploymentStatus);
    router.get('/employees/:id/history', requireRole(['admin', 'hr', 'manager']), controllers.employees.getChangeLogs);
    router.delete('/employees/:id', requireRole(['admin']), controllers.employees.deleteEmployee);

    // Employee documents
    router.post('/employees/:id/documents', requireRole(['admin', 'hr']), controllers.employees.addDocument);
    router.put('/employees/:employeeId/documents/:documentId', requireRole(['admin', 'hr']), controllers.employees.updateDocument);
    router.delete('/employees/:employeeId/documents/:documentId', requireRole(['admin', 'hr']), controllers.employees.deleteDocument);

    // Contracts
    router.get('/contracts', requireRole(['admin', 'hr', 'manager']), controllers.contracts.listContracts);
    router.get('/contracts/expiring', requireRole(['admin', 'hr', 'manager']), controllers.contracts.listExpiringContracts);
    router.get('/employees/:id/contracts', controllers.contracts.getContractHistory);
    router.post('/employees/:id/contracts', requireRole(['admin', 'hr']), controllers.contracts.createContractForEmployee);
    router.put('/contracts/:id', requireRole(['admin', 'hr']), controllers.contracts.updateContract);
    router.post('/contracts/:id/renew', requireRole(['admin', 'hr']), controllers.contracts.renewContract);
    router.delete('/contracts/:id', requireRole(['admin', 'hr']), controllers.contracts.deleteContract);

    // Timesheets (attendance)
    router.post('/timesheets/checkin', controllers.timesheets.checkin);
    router.post('/timesheets/checkout', controllers.timesheets.checkout);
    router.get('/timesheets', controllers.timesheets.list);
    router.get('/timesheets/today', controllers.timesheets.getToday);
    router.get('/timesheets/check-status', controllers.timesheets.checkStatus);
    router.post('/timesheets/check-geofencing', controllers.timesheets.checkGeofencing);
    router.get('/timesheets/settings', requireRole(['admin', 'hr']), controllers.timesheets.getSettings);
    router.get('/timesheets/current-shift', controllers.timesheets.getCurrentShift);
    router.get('/timesheets/summary', requireRole(['admin', 'hr', 'manager']), controllers.timesheets.getSummary);
    router.get('/timesheets/export', requireRole(['admin', 'hr', 'manager']), controllers.timesheets.export);

    // Adjustment requests
    router.post('/timesheets/adjustment-requests', controllers.timesheets.requestAdjustment);
    router.get('/timesheets/adjustment-requests', requireRole(['admin', 'hr', 'manager']), controllers.timesheets.listAdjustmentRequests);
    router.post('/timesheets/adjustment-requests/:id/approve', requireRole(['admin', 'hr', 'manager']), controllers.timesheets.approveAdjustment);
    router.post('/timesheets/adjustment-requests/:id/reject', requireRole(['admin', 'hr', 'manager']), controllers.timesheets.rejectAdjustment);

    // Leave early / Late arrival requests
    router.post('/leave-early-requests', controllers.leaveEarly.createRequest);
    router.get('/leave-early-requests', requireRole(['admin', 'hr', 'manager']), controllers.leaveEarly.listRequests);
    router.get('/leave-early-requests/my', controllers.leaveEarly.getMyRequests);
    router.post('/leave-early-requests/:id/approve', requireRole(['admin', 'hr', 'manager']), controllers.leaveEarly.approveRequest);
    router.post('/leave-early-requests/:id/reject', requireRole(['admin', 'hr', 'manager']), controllers.leaveEarly.rejectRequest);
    router.delete('/leave-early-requests/:id', controllers.leaveEarly.deleteRequest);

    // Shift management
    router.get('/shifts', requireRole(['admin', 'hr', 'manager']), controllers.shifts.list);
    router.post('/shifts', requireRole(['admin', 'hr']), controllers.shifts.create);
    router.put('/shifts/:id', requireRole(['admin', 'hr']), controllers.shifts.update);
    router.delete('/shifts/:id', requireRole(['admin']), controllers.shifts.delete);

    // Leave management
    router.get('/leaves/types', controllers.leaves.getLeaveTypes);
    router.get('/leaves/requests', controllers.leaves.list);
    router.get('/leaves/balance', controllers.leaves.getBalances);
    router.post('/leaves/requests', controllers.leaves.create);
    router.put('/leaves/requests/:id', controllers.leaves.update);
    router.post('/leaves/requests/:id/approve', requireRole(['admin', 'hr', 'manager']), controllers.leaves.approve);
    router.post('/leaves/requests/:id/reject', requireRole(['admin', 'hr', 'manager']), controllers.leaves.reject);
    router.delete('/leaves/requests/:id', requireRole(['admin', 'hr', 'manager']), controllers.leaves.deleteLeave);
    router.get('/leaves/balance', controllers.leaves.getBalances);

    // Payroll
    router.post('/payroll/calculate', requireRole(['admin', 'hr', 'accountant']), controllers.payroll.calculate);
    router.post('/payroll/lock', requireRole(['admin', 'hr']), controllers.payroll.lockPayroll);
    router.get('/payroll/summary', requireRole(['admin', 'hr', 'accountant']), controllers.payroll.summary);
    router.get('/payroll/records', requireRole(['admin', 'hr', 'accountant']), controllers.payroll.getRecords);
    router.get('/payroll/export', requireRole(['admin', 'hr', 'accountant']), controllers.payroll.export);
    router.put('/payroll/:id', requireRole(['admin', 'hr', 'accountant']), controllers.payroll.updatePayroll);
    router.put('/payroll/:id/status', requireRole(['admin', 'hr', 'accountant']), controllers.payroll.updateStatus);
    router.post('/payroll/:id/approve', requireRole(['admin', 'hr', 'accountant']), controllers.payroll.approvePayroll);
    router.post('/payroll/:id/pay', requireRole(['admin', 'accountant']), controllers.payroll.markAsPaid);
    router.delete('/payroll/:id', requireRole(['admin', 'hr', 'accountant']), controllers.payroll.deletePayroll);
    router.get('/payroll/payslip', controllers.payroll.getPayslip);

    // Compliance
    router.get('/compliance/check', requireRole(['admin', 'hr', 'manager']), controllers.compliance.check);
    router.get('/compliance/dashboard', requireRole(['admin', 'hr', 'manager']), controllers.compliance.getDashboard);
    router.get('/compliance/report', requireRole(['admin', 'hr', 'manager']), controllers.compliance.getReport);
    router.get('/compliance/alerts', requireRole(['admin', 'hr', 'manager']), controllers.compliance.getAlerts);

    // Salary adjustments
    router.get('/salary-adjustments', requireRole(['admin', 'hr', 'accountant']), controllers.salary.listSalaryAdjustments);
    router.post('/salary-adjustments', requireRole(['admin', 'hr']), controllers.salary.createSalaryAdjustment);
    router.put('/salary-adjustments/:id', requireRole(['admin', 'hr']), controllers.salary.updateSalaryAdjustment);
    router.post('/salary-adjustments/:id/approve', requireRole(['admin', 'hr', 'manager']), controllers.salary.approveSalaryAdjustment);
    router.delete('/salary-adjustments/:id', requireRole(['admin', 'hr']), controllers.salary.deleteSalaryAdjustment);

    // Rewards & disciplinary
    router.get('/rewards', requireRole(['admin', 'hr', 'manager']), controllers.rewards.listRewards);
    router.post('/rewards', requireRole(['admin', 'hr', 'manager']), controllers.rewards.createReward);
    router.put('/rewards/:id', requireRole(['admin', 'hr', 'manager']), controllers.rewards.updateReward);
    router.delete('/rewards/:id', requireRole(['admin', 'hr']), controllers.rewards.deleteReward);

    router.get('/disciplinary-actions', requireRole(['admin', 'hr', 'manager']), controllers.disciplinary.listDisciplinaryActions);
    router.post('/disciplinary-actions', requireRole(['admin', 'hr', 'manager']), controllers.disciplinary.createDisciplinaryAction);
    router.put('/disciplinary-actions/:id', requireRole(['admin', 'hr', 'manager']), controllers.disciplinary.updateDisciplinaryAction);
    router.post('/disciplinary-actions/:id/acknowledge', controllers.disciplinary.acknowledgeDisciplinaryAction);
    router.delete('/disciplinary-actions/:id', requireRole(['admin', 'hr']), controllers.disciplinary.deleteDisciplinaryAction);

    // Training
    router.get('/training-programs', requireRole(['admin', 'hr', 'manager']), controllers.training.listTrainingPrograms);
    router.post('/training-programs', requireRole(['admin', 'hr', 'manager']), controllers.training.createTrainingProgram);
    router.put('/training-programs/:id', requireRole(['admin', 'hr', 'manager']), controllers.training.updateTrainingProgram);
    router.delete('/training-programs/:id', requireRole(['admin', 'hr']), controllers.training.deleteTrainingProgram);

    router.get('/training-enrollments', requireRole(['admin', 'hr', 'manager']), controllers.training.listEnrollments);
    router.post('/training-enrollments', requireRole(['admin', 'hr', 'manager']), controllers.training.enrollEmployee);
    router.put('/training-enrollments/:id', requireRole(['admin', 'hr', 'manager']), controllers.training.updateEnrollment);
    router.post('/training-enrollments/:id/evaluate', requireRole(['admin', 'hr', 'manager']), controllers.training.evaluateEnrollment);
    router.delete('/training-enrollments/:id', requireRole(['admin', 'hr']), controllers.training.deleteEnrollment);

    // Holidays
    router.get('/holidays', requireRole(['admin', 'hr', 'manager']), controllers.holidays.listHolidays);
    router.post('/holidays', requireRole(['admin', 'hr']), controllers.holidays.createHoliday);
    router.put('/holidays/:id', requireRole(['admin', 'hr']), controllers.holidays.updateHoliday);
    router.delete('/holidays/:id', requireRole(['admin']), controllers.holidays.deleteHoliday);

    // Insurance
    router.get('/insurance', controllers.insurance.listRecords);
    router.post('/insurance', requireRole(['admin', 'hr']), controllers.insurance.enroll);
    router.put('/insurance/:id', requireRole(['admin', 'hr']), controllers.insurance.updateRecord);
    router.post('/insurance/:id/submit', requireRole(['admin', 'hr']), controllers.insurance.submitContribution);
    router.post('/insurance/:id/close', requireRole(['admin', 'hr']), controllers.insurance.closeRecord);
    router.delete('/insurance/:id', requireRole(['admin', 'hr']), controllers.insurance.deleteRecord);
    router.get('/insurance/summary', requireRole(['admin', 'hr', 'manager']), controllers.insurance.getSummary);
    router.get('/insurance/export', requireRole(['admin', 'hr', 'manager']), controllers.insurance.exportReport);


    // Permissions
    router.get('/permissions', requireRole(['admin', 'hr']), controllers.permissions.list);
    router.post('/permissions', requireRole(['admin']), controllers.permissions.assign);
    router.put('/permissions/:id', requireRole(['admin']), controllers.permissions.update);
    router.delete('/permissions/:id', requireRole(['admin']), controllers.permissions.remove);
    router.get('/permissions/me', controllers.permissions.getMyPermissions);

    // HR reports
    router.get('/reports/headcount', requireRole(['admin', 'hr', 'manager']), controllers.reports.headcount);
    router.get('/reports/headcount/export', requireRole(['admin', 'hr', 'manager']), controllers.reports.exportHeadcount);
    router.get('/reports/leave', requireRole(['admin', 'hr', 'manager']), controllers.reports.leave);
    router.get('/reports/leave/export', requireRole(['admin', 'hr', 'manager']), controllers.reports.exportLeave);
    router.get('/reports/contracts', requireRole(['admin', 'hr', 'manager']), controllers.reports.contracts);
    router.get('/reports/contracts/export', requireRole(['admin', 'hr', 'manager']), controllers.reports.exportContracts);
    router.get('/reports/payroll', requireRole(['admin', 'hr', 'accountant']), controllers.reports.payroll);
    router.get('/reports/payroll/export', requireRole(['admin', 'hr', 'accountant']), controllers.reports.exportPayroll);
    router.get('/reports/performance', requireRole(['admin', 'hr', 'manager']), controllers.reports.performance);
    router.get('/reports/performance/export', requireRole(['admin', 'hr', 'manager']), controllers.reports.exportPerformance);

    return router;
};

