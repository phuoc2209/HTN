const express = require('express');
const router = express.Router();

module.exports = (models, controllers) => {
    const { requireRole } = require('../../../middlewares/authMiddleware');
    const { tickets, categories, teams, devices, reports, knowledgeBase, notifications } = controllers;

    // =====================================================
    // TICKET MANAGEMENT ROUTES
    // =====================================================
    router.get('/tickets', tickets.listTickets);
    router.get('/tickets/:id', tickets.getTicket);
    router.post('/tickets', tickets.createTicket);
    router.put('/tickets/:id', requireRole(['admin', 'technician']), tickets.updateTicket);
    router.post('/tickets/:id/assign', requireRole(['admin', 'technician']), tickets.assignTicket);
    router.post('/tickets/:id/status', requireRole(['admin', 'technician']), tickets.updateStatus);
    router.post('/tickets/:id/activities', tickets.addActivity);
    router.post('/tickets/:id/close', requireRole(['admin', 'technician']), tickets.closeTicket);
    router.post('/tickets/:id/reopen', tickets.reopenTicket);

    // File attachments (TODO: implement later)
    // router.post('/tickets/:id/attachments', tickets.uploadAttachment);
    // router.get('/tickets/:id/attachments/:attachmentId', tickets.downloadAttachment);

    // =====================================================
    // TICKET CATEGORIES
    // =====================================================
    router.get('/categories', categories.listCategories);
    router.post('/categories', requireRole(['admin']), categories.createCategory);
    router.put('/categories/:id', requireRole(['admin']), categories.updateCategory);
    router.delete('/categories/:id', requireRole(['admin']), categories.deleteCategory);

    // =====================================================
    // IT TEAMS
    // =====================================================
    router.get('/teams', teams.listTeams);
    router.post('/teams', requireRole(['admin']), teams.createTeam);
    router.put('/teams/:id', requireRole(['admin']), teams.updateTeam);
    router.delete('/teams/:id', requireRole(['admin']), teams.deleteTeam);
    router.post('/teams/:id/members', requireRole(['admin']), teams.addMember);
    router.delete('/teams/:id/members/:userId', requireRole(['admin']), teams.removeMember);

    // =====================================================
    // DEVICES
    // =====================================================
    router.get('/devices', devices.listDevices);
    router.post('/devices', requireRole(['admin', 'technician']), devices.createDevice);
    router.put('/devices/:id', requireRole(['admin', 'technician']), devices.updateDevice);
    router.delete('/devices/:id', requireRole(['admin']), devices.deleteDevice);

    // =====================================================
    // REPORTS & STATISTICS
    // =====================================================
    router.get('/reports/statistics', requireRole(['admin', 'technician', 'manager']), reports.getStatistics);
    router.get('/reports/sla-compliance', requireRole(['admin', 'technician', 'manager']), reports.getSLACompliance);

    // Excel exports
    router.get('/reports/export-ticket-log', requireRole(['admin', 'technician', 'manager']), reports.exportTicketLog);
    router.get('/reports/export-qa', requireRole(['admin', 'technician', 'manager']), reports.exportQA);
    router.get('/reports/export-master-data', requireRole(['admin', 'technician', 'manager']), reports.exportMasterData);
    router.get('/reports/export-all', requireRole(['admin', 'technician', 'manager']), reports.exportAll);

    // =====================================================
    // KNOWLEDGE BASE (Q&A)
    // =====================================================
    router.get('/knowledge-base', knowledgeBase.listArticles);
    router.get('/knowledge-base/:id', knowledgeBase.getArticle);
    router.post('/knowledge-base', requireRole(['admin', 'technician']), knowledgeBase.createArticle);
    router.put('/knowledge-base/:id', requireRole(['admin', 'technician']), knowledgeBase.updateArticle);
    router.delete('/knowledge-base/:id', requireRole(['admin']), knowledgeBase.deleteArticle);
    router.get('/knowledge-base/search', knowledgeBase.searchArticles);
    router.post('/tickets/:id/link-kb', requireRole(['admin', 'technician']), knowledgeBase.linkToTicket);

    // =====================================================
    // NOTIFICATIONS
    // =====================================================
    router.get('/notifications', notifications.listNotifications);
    router.post('/notifications/:id/read', notifications.markAsRead);
    router.post('/notifications/read-all', notifications.markAllAsRead);

    return router;
};
