const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../../middlewares/authMiddleware');
const categoryController = require('../controllers/categoryController');

router.get('/', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), categoryController.list);
router.get('/:id', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), categoryController.getById);
router.get('/type/:type', requireAuth(['admin', 'accountant', 'project_manager', 'viewer']), categoryController.getByType);
router.post('/', requireAuth(['admin']), categoryController.create);
router.put('/:id', requireAuth(['admin']), categoryController.update);
router.delete('/:id', requireAuth(['admin']), categoryController.remove);

module.exports = router;










