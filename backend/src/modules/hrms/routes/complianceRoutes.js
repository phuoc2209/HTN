const express = require('express');
module.exports = (models, controllers) => {
    const router = express.Router();
    router.get('/check', controllers.compliance.check);
    router.get('/dashboard', controllers.compliance.getDashboard);
    router.get('/report', controllers.compliance.getReport);
    router.get('/alerts', controllers.compliance.getAlerts);
    return router;
};






