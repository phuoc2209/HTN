const express = require('express');

module.exports = (models, controllers) => {
    const router = express.Router();

    // Attendance actions
    router.post('/checkin', controllers.attendance.checkin);
    router.post('/checkout', controllers.attendance.checkout);
    router.get('/export', controllers.attendance.export);
    router.get('/summary', controllers.attendance.getSummary);
    router.get('/', controllers.attendance.list);

    // Additional endpoints consumed by the frontend
    router.get('/today', controllers.attendance.getToday);
    router.get('/check-status', controllers.attendance.checkStatus);
    router.post('/check-geofencing', controllers.attendance.checkGeofencing);
    router.get('/settings', controllers.attendance.getSettings);
    router.get('/current-shift', controllers.attendance.getCurrentShift);

    // Attendance adjustments
    router.post('/adjustment-requests', controllers.attendance.requestAdjustment);
    router.get('/adjustment-requests', controllers.attendance.listAdjustmentRequests);
    router.post('/adjustment-requests/:id/approve', controllers.attendance.approveAdjustment);
    router.post('/adjustment-requests/:id/reject', controllers.attendance.rejectAdjustment);
    router.post('/manual-edit', controllers.attendance.manualEditAttendance);

    // Shifts
    router.get('/shifts', controllers.shifts.list);
    router.post('/shifts', controllers.shifts.create);
    router.put('/shifts/:id', controllers.shifts.update);
    router.delete('/shifts/:id', controllers.shifts.delete);

    // Leave management
    router.get('/leave-types', controllers.leaves.getLeaveTypes);
    router.get('/leave-requests', controllers.leaves.list);
    router.post('/leave-requests', controllers.leaves.create);
    router.put('/leave-requests/:id', controllers.leaves.update);

    return router;
};












