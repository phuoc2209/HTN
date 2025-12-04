const express = require('express');
const router = express.Router();

module.exports = (models, requireAuth) => {
    const knowledgeBaseController = require('../controllers/knowledgeBaseController')(models);

    router.get('/', requireAuth(), knowledgeBaseController.list);
    router.get('/:id', requireAuth(), knowledgeBaseController.getById);
    router.post('/', requireAuth(), knowledgeBaseController.create);
    router.put('/:id', requireAuth(), knowledgeBaseController.update);
    router.delete('/:id', requireAuth(), knowledgeBaseController.delete);
    router.get('/search', requireAuth(), knowledgeBaseController.search);
    router.post('/:id/use', requireAuth(), knowledgeBaseController.incrementUsage);

    return router;
};
