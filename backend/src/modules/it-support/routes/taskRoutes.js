const express = require('express');
const router = express.Router();

module.exports = (models, requireAuth) => {
    const taskController = require('../controllers/taskController')(models);

    // CRUD operations
    router.get('/', requireAuth(), taskController.list);
    router.get('/:id', requireAuth(), taskController.getById);
    router.post('/', requireAuth(), taskController.create);
    router.put('/:id', requireAuth(), taskController.update);
    router.delete('/:id', requireAuth(), taskController.delete);

    // Confirmation workflow
    router.post('/:id/confirm', requireAuth(), taskController.confirmTask);
    router.put('/:id/progress', requireAuth(), taskController.updateProgress);
    router.post('/:id/complete', requireAuth(), taskController.completeTask);

    // Assignment
    router.put('/:id/assign', requireAuth(), taskController.assign);
    router.put('/:id/reassign', requireAuth(), taskController.reassign);
    router.get('/supporters/available', requireAuth(), taskController.getAvailableSupporters);

    // Dashboard
    router.get('/dashboard/stats', requireAuth(), taskController.getDashboard);

    // Export
    router.get('/export/excel', requireAuth(), taskController.exportToExcel);

    return router;
};
