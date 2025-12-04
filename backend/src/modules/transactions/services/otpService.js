const crypto = require('crypto');

class OTPService {
    constructor() {
        // Store OTPs in memory (for production, consider Redis)
        this.otpStorage = new Map();
        this.cleanupInterval = setInterval(() => {
            this.cleanupExpiredOTPs();
        }, 60000); // Cleanup every minute
    }

    generateOTP(length = 6) {
        return crypto.randomInt(100000, 999999).toString();
    }

    createOTP(email, type = 'password_reset', userId = null) {
        const otpCode = this.generateOTP();
        const expiresAt = Date.now() + (parseInt(process.env.OTP_EXPIRES_IN) || 300000); // 5 minutes default

        const otpData = {
            code: otpCode,
            email: email,
            type: type,
            userId: userId,
            createdAt: Date.now(),
            expiresAt: expiresAt,
            isUsed: false
        };

        // Store with key: email_type
        const key = `${email}_${type}`;
        this.otpStorage.set(key, otpData);

        return otpCode;
    }

    verifyOTP(email, otpCode, type = 'password_reset') {
        const key = `${email}_${type}`;
        const otpData = this.otpStorage.get(key);

        if (!otpData) {
            return { valid: false, message: 'OTP không tồn tại' };
        }

        if (otpData.isUsed) {
            return { valid: false, message: 'OTP đã được sử dụng' };
        }

        if (Date.now() > otpData.expiresAt) {
            this.otpStorage.delete(key);
            return { valid: false, message: 'OTP đã hết hạn' };
        }

        if (otpData.code !== otpCode) {
            return { valid: false, message: 'Mã OTP không đúng' };
        }

        // Mark as used
        otpData.isUsed = true;
        this.otpStorage.set(key, otpData);

        return { valid: true, userId: otpData.userId };
    }

    invalidateOTP(email, type = 'password_reset') {
        const key = `${email}_${type}`;
        this.otpStorage.delete(key);
    }

    cleanupExpiredOTPs() {
        const now = Date.now();
        for (const [key, otpData] of this.otpStorage.entries()) {
            if (now > otpData.expiresAt) {
                this.otpStorage.delete(key);
            }
        }
    }

    // Get OTP info for debugging (remove in production)
    getOTPInfo(email, type = 'password_reset') {
        const key = `${email}_${type}`;
        const otpData = this.otpStorage.get(key);
        if (!otpData) return null;

        return {
            email: otpData.email,
            type: otpData.type,
            isUsed: otpData.isUsed,
            expiresIn: Math.max(0, otpData.expiresAt - Date.now()),
            createdAt: new Date(otpData.createdAt).toISOString()
        };
    }
}

// Create singleton instance
const otpService = new OTPService();

module.exports = otpService;

