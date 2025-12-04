const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../../middlewares/authMiddleware');
const templateController = require('../controllers/templateController');

// All template routes require admin or accountant access
router.post('/',
    requireAuth(['admin', 'accountant']),
    templateController.createTemplate
);

router.get('/',
    requireAuth(['admin', 'accountant', 'project_manager']),
    templateController.getTemplates
);

router.get('/default',
    requireAuth(['admin', 'accountant', 'project_manager']),
    templateController.getDefaultTemplate
);

router.get('/:id',
    requireAuth(['admin', 'accountant', 'project_manager']),
    templateController.getTemplate
);

router.put('/:id',
    requireAuth(['admin', 'accountant']),
    templateController.updateTemplate
);

router.delete('/:id',
    requireAuth(['admin']),
    templateController.deleteTemplate
);

router.post('/:id/duplicate',
    requireAuth(['admin', 'accountant']),
    templateController.duplicateTemplate
);

module.exports = router;









