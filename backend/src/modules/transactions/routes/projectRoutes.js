const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { requireAuth } = require('../../../middlewares/authMiddleware');
const { auditMiddleware } = require('../../../middlewares/auditMiddleware');

router.get('/', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), projectController.list);
router.post('/', requireAuth(['admin', 'accountant']), auditMiddleware('projects'), projectController.create);
router.get('/:id', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), projectController.getById);
router.put('/:id', requireAuth(['admin', 'accountant']), auditMiddleware('projects'), projectController.update);
router.delete('/:id', requireAuth(['admin']), auditMiddleware('projects'), projectController.delete);

module.exports = router;
