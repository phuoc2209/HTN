const express = require('express');

module.exports = (models, controllers) => {
    const router = express.Router();

    // Employee Management
    router.get('/employees', controllers.employees.listEmployees);
    router.get('/employees/:id', controllers.employees.getEmployeeById);
    router.put('/employees/:id', controllers.employees.updateEmployee);
    router.delete('/employees/:id', controllers.employees.deleteEmployee);

    // Employee Documents
    router.post('/employees/:id/documents', controllers.employees.addDocument);
    router.put('/employees/:employeeId/documents/:documentId', controllers.employees.updateDocument);
    router.delete('/employees/:employeeId/documents/:documentId', controllers.employees.deleteDocument);

    // Salary Adjustments
    router.get('/salary-adjustments', controllers.salary.listSalaryAdjustments);
    router.post('/salary-adjustments', controllers.salary.createSalaryAdjustment);
    router.put('/salary-adjustments/:id', controllers.salary.updateSalaryAdjustment);
    router.post('/salary-adjustments/:id/approve', controllers.salary.approveSalaryAdjustment);

    // Performance Reviews
    router.get('/performance-reviews', controllers.performance.listPerformanceReviews);
    router.get('/performance-reviews/:id', controllers.performance.getPerformanceReviewById);
    router.post('/performance-reviews', controllers.performance.createPerformanceReview);
    router.put('/performance-reviews/:id', controllers.performance.updatePerformanceReview);
    router.post('/performance-reviews/:id/submit', controllers.performance.submitPerformanceReview);
    router.post('/performance-reviews/:id/approve', controllers.performance.approvePerformanceReview);

    // Rewards & Recognitions
    router.get('/rewards', controllers.rewards.listRewards);
    router.post('/rewards', controllers.rewards.createReward);
    router.put('/rewards/:id', controllers.rewards.updateReward);
    router.delete('/rewards/:id', controllers.rewards.deleteReward);

    // Disciplinary Actions
    router.get('/disciplinary-actions', controllers.disciplinary.listDisciplinaryActions);
    router.post('/disciplinary-actions', controllers.disciplinary.createDisciplinaryAction);
    router.put('/disciplinary-actions/:id', controllers.disciplinary.updateDisciplinaryAction);
    router.post('/disciplinary-actions/:id/acknowledge', controllers.disciplinary.acknowledgeDisciplinaryAction);

    // Training Programs
    router.get('/training-programs', controllers.training.listTrainingPrograms);
    router.post('/training-programs', controllers.training.createTrainingProgram);
    router.put('/training-programs/:id', controllers.training.updateTrainingProgram);

    // Training Enrollments
    router.get('/training-enrollments', controllers.training.listEnrollments);
    router.post('/training-enrollments', controllers.training.enrollEmployee);
    router.put('/training-enrollments/:id', controllers.training.updateEnrollment);

    // Holidays
    router.get('/holidays', controllers.holidays.listHolidays);
    router.post('/holidays', controllers.holidays.createHoliday);
    router.put('/holidays/:id', controllers.holidays.updateHoliday);
    router.delete('/holidays/:id', controllers.holidays.deleteHoliday);

    return router;
};









