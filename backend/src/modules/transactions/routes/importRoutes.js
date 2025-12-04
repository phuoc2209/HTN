const express = require('express');
const multer = require('multer');
const router = express.Router();
const { requireAuth } = require('../../../middlewares/authMiddleware');
const { auditMiddleware } = require('../../../middlewares/auditMiddleware');
const importController = require('../controllers/importController');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

router.post('/preview', requireAuth(['admin', 'accountant']), upload.single('file'), importController.preview);
router.post('/commit', requireAuth(['admin', 'accountant']), upload.single('file'), auditMiddleware('transactions'), importController.commit);
router.post('/handle-duplicates', requireAuth(['admin', 'accountant']), auditMiddleware('transactions'), importController.handleDuplicates);

module.exports = router;


