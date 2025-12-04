const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../../middlewares/authMiddleware');
const reportController = require('../controllers/reportController');

router.get('/project-pnl', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), reportController.projectPnL);
router.get('/dashboard', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), reportController.dashboard);
router.get('/partner', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), reportController.partnerReport);
router.get('/cashflow', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), reportController.cashFlowReport);
router.get('/project-performance', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), reportController.projectPerformance);
router.get('/monthly-report', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), reportController.monthlyReport);


module.exports = router;

