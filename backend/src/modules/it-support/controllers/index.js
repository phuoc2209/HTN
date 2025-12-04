const ticketController = require('./ticketController');
const categoryController = require('./categoryController');
const teamController = require('./teamController');
const deviceController = require('./deviceController');
const reportController = require('./reportController');
const knowledgeBaseController = require('./knowledgeBaseController');
const notificationController = require('./notificationController');

module.exports = (models) => {
    return {
        tickets: ticketController(models),
        categories: categoryController(models),
        teams: teamController(models),
        devices: deviceController(models),
        reports: reportController(models),
        knowledgeBase: knowledgeBaseController(models),
        notifications: notificationController(models)
    };
};
