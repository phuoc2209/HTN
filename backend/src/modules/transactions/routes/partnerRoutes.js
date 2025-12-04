const express = require('express');
const router = express.Router();
const partnerController = require('../controllers/partnerController');
const { requireAuth } = require('../../../middlewares/authMiddleware');
const { auditMiddleware } = require('../../../middlewares/auditMiddleware');

router.get('/', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), partnerController.list);
router.post('/', requireAuth(['admin', 'accountant']), auditMiddleware('partners'), partnerController.create);
router.put('/:id', requireAuth(['admin', 'accountant']), auditMiddleware('partners'), partnerController.update);
router.delete('/:id', requireAuth(['admin']), auditMiddleware('partners'), partnerController.delete);

module.exports = router;
