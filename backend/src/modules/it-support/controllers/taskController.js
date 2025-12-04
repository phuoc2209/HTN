// Main task controller - delegates to specific controllers
const crudController = require('./task/crudController');
const confirmationController = require('./task/confirmationController');
const assignmentController = require('./task/assignmentController');
const dashboardController = require('./task/dashboardController');
const exportController = require('./task/exportController');

module.exports = (models) => {
    return {
        // CRUD operations
        ...crudController(models),

        // Confirmation workflow
        ...confirmationController(models),

        // Assignment
        ...assignmentController(models),

        // Dashboard
        ...dashboardController(models),

        // Export
        ...exportController(models)
    };
};
