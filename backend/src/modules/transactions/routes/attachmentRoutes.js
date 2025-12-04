const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../../middlewares/authMiddleware');
const attachmentController = require('../controllers/attachmentController');

// Upload file - requires authentication
router.post('/upload',
    requireAuth(['admin', 'accountant', 'project_manager']),
    attachmentController.uploadMiddleware.single('file'),
    attachmentController.uploadFile
);

// Get attachments - different permissions based on role
router.get('/',
    requireAuth(['admin', 'accountant', 'project_manager', 'viewer', 'partner']),
    attachmentController.getAttachments
);

// Download file - requires authentication
router.get('/:id/download',
    requireAuth(['admin', 'accountant', 'project_manager', 'viewer', 'partner']),
    attachmentController.downloadFile
);

// Delete attachment - only admin and uploader can delete
router.delete('/:id',
    requireAuth(['admin', 'accountant', 'project_manager']),
    attachmentController.deleteAttachment
);

module.exports = router;