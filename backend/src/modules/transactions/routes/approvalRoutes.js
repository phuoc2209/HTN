const express = require('express');
const router = express.Router();
const approvalController = require('../controllers/approvalController');

router.post('/', approvalController.requestApproval);
router.post('/:id/approve', approvalController.approve);
router.post('/:id/reject', approvalController.reject);

module.exports = router;

