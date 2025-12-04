const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../../middlewares/authMiddleware');
const ruleController = require('../controllers/ruleController');

router.get('/', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), ruleController.list);
router.get('/:id', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), ruleController.getById);
router.post('/', requireAuth(['admin', 'accountant']), ruleController.create);
router.put('/:id', requireAuth(['admin', 'accountant']), ruleController.update);
router.put('/:id/priority', requireAuth(['admin', 'accountant']), ruleController.updatePriority);
router.put('/:id/toggle-status', requireAuth(['admin', 'accountant']), ruleController.toggleStatus);
router.delete('/:id', requireAuth(['admin']), ruleController.remove);
router.post('/apply', requireAuth(['admin', 'accountant']), ruleController.applyRules);

module.exports = router;

