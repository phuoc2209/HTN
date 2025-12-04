const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../../middlewares/authMiddleware');
const { transactionValidations } = require('../../../middlewares/validation');
const { auditTransaction } = require('../../../middlewares/auditMiddleware');
const transactionController = require('../controllers/transactionController');

router.get('/test', requireAuth(['admin', 'accountant']), transactionController.test);
router.get('/', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), transactionController.list);
router.post('/assign', requireAuth(['admin', 'accountant', 'project_manager']), auditTransaction, transactionValidations.assignBulk, transactionController.assignBulk);
router.post('/:id/reconcile', requireAuth(['admin', 'accountant']), auditTransaction, transactionController.reconcile);
router.post('/lock-period', requireAuth(['admin']), auditTransaction, transactionController.lockPeriod);
// Route DELETE :id – ĐẶT CUỐI CÙNG để tránh conflict
router.delete('/:id', 
    requireAuth(['admin', 'accountant']), 
    transactionController.destroy
);
module.exports = router;

