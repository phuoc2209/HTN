const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth } = require('../../../middlewares/authMiddleware');

// Public routes
router.post('/resend-otp', authController.resendOTP);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.post('/login', authController.login);

// Protected routes
router.get('/me', requireAuth(), authController.me);

module.exports = router;

