const { verifyToken } = require('../utils/jwt');
const logger = require('../utils/logger');
const { AppError } = require('../utils/errorHandler');

const requireAuth = (roles = []) => {
    return (req, res, next) => {
        try {
            const authHeader = req.headers['authorization'];
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                throw new AppError('Token không được cung cấp', 401, 'NO_TOKEN');
            }

            const token = authHeader.slice(7);
            const payload = verifyToken(token);
            req.user = payload;

            // Check role-based access
            if (roles.length > 0) {
                const userRoles = Array.isArray(payload.role) ? payload.role : [payload.role];
                const hasRequiredRole = roles.some(requiredRole => userRoles.includes(requiredRole));

                if (!hasRequiredRole) {
                    throw new AppError('Không có quyền truy cập', 403, 'FORBIDDEN');
                }
            }

            // Partner role has limited access - only see their own data
            const userRoles = Array.isArray(payload.role) ? payload.role : [payload.role];
            if (userRoles.includes('partner')) {
                req.partnerFilter = { partner_id: payload.partner_id };
            }

            next();
        } catch (error) {
            if (error instanceof AppError) {
                return next(error);
            }

            logger.error('Auth middleware error:', error);

            if (error.name === 'TokenExpiredError') {
                return next(new AppError('Token đã hết hạn', 401, 'TOKEN_EXPIRED'));
            }

            if (error.name === 'JsonWebTokenError') {
                return next(new AppError('Token không hợp lệ', 401, 'INVALID_TOKEN'));
            }

            return next(new AppError('Xác thực thất bại', 401, 'AUTH_FAILED'));
        }
    };
};

module.exports = {
    requireAuth
};










