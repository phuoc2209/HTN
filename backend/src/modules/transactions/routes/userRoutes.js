const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { requireAuth } = require('../../../middlewares/authMiddleware');
const { auditMiddleware } = require('../../../middlewares/auditMiddleware');

router.get('/', requireAuth(['admin']), userController.list);
router.get('/:id', requireAuth(['admin', 'accountant']), userController.getById);
router.post('/', requireAuth(['admin']), auditMiddleware('users'), userController.create);
router.put('/:id', requireAuth(['admin']), auditMiddleware('users'), userController.update);

module.exports = router;
