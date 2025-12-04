const express = require('express');
const { requireAuth } = require('../../shared/middlewares/authMiddleware');
const { authValidations } = require('../../shared/middlewares/validation');

module.exports = (models, authController) => {
    const router = express.Router();

    // Public routes
    router.post('/resend-otp', authController.resendOTP);
    router.post('/forgot-password', authController.forgotPassword);
    router.post('/reset-password', authController.resetPassword);
    router.post('/login', authValidations.login, authController.login);

    // Protected routes
    router.get('/me', requireAuth(), authController.me);

    return router;
};










