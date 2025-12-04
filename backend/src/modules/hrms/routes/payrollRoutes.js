const express = require('express');

module.exports = (models, controllers) => {
    const router = express.Router();

    router.post('/calculate', controllers.payroll.calculate);
    router.get('/summary', controllers.payroll.summary);

    router.get('/records', controllers.payroll.getRecords);
    router.get('/export', controllers.payroll.export);
    router.put('/:id/status', controllers.payroll.updateStatus);

    return router;
};












