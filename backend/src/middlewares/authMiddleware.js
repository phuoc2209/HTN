const { verifyToken } = require('../config/jwt');

const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'Token không được cung cấp' });
        }

        const token = authHeader.slice(7);
        const payload = verifyToken(token);
        req.user = payload;

        const userRoles = Array.isArray(payload.role) ? payload.role : [payload.role];
        if (userRoles.includes('partner')) {
            req.partnerFilter = { partner_id: payload.partner_id };
        }

        next();
    } catch (error) {
        console.error('Auth middleware error:', error);

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token đã hết hạn' });
        }

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ success: false, message: 'Token không hợp lệ' });
        }

        return res.status(401).json({ success: false, message: 'Xác thực thất bại' });
    }
};

const requireRole = (roles = []) => (req, res, next) => {
    try {
        if (roles.length > 0) {
            const userRoles = Array.isArray(req.user.role) ? req.user.role : [req.user.role];
            const hasRequiredRole = roles.some(requiredRole => userRoles.includes(requiredRole));

            if (!hasRequiredRole) {
                return res.status(403).json({ success: false, message: 'Không có quyền truy cập' });
            }
        }
        next();
    } catch (error) {
        console.error('Role middleware error:', error);
        return res.status(403).json({ success: false, message: 'Kiểm tra quyền thất bại' });
    }
};

const requireAuth = (roles = []) => (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'Token không được cung cấp' });
        }

        const token = authHeader.slice(7);
        const payload = verifyToken(token);
        req.user = payload;

        if (roles.length > 0) {
            const userRoles = Array.isArray(payload.role) ? payload.role : [payload.role];
            const hasRequiredRole = roles.some(requiredRole => userRoles.includes(requiredRole));

            if (!hasRequiredRole) {
                return res.status(403).json({ success: false, message: 'Không có quyền truy cập' });
            }
        }

        const userRoles = Array.isArray(payload.role) ? payload.role : [payload.role];
        if (userRoles.includes('partner')) {
            req.partnerFilter = { partner_id: payload.partner_id };
        }

        next();
    } catch (error) {
        console.error('Auth middleware error:', error.message);

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token đã hết hạn' });
        }

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ success: false, message: 'Token không hợp lệ' });
        }

        return res.status(401).json({ success: false, message: 'Xác thực thất bại' });
    }
};

module.exports = {
    requireAuth,
    authenticateToken,
    requireRole
};



exports.requireAuth = (roles = []) => {
    return (req, res, next) => {
        try {
            const authHeader = req.headers['authorization'];
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                return res.status(401).json({
                    success: false,
                    message: 'Token không được cung cấp'
                });
            }

            const token = authHeader.slice(7);
            const payload = verifyToken(token);

            // Check if user still exists and is active
            req.user = payload;

            // Check role-based access
            if (roles.length > 0) {
                const userRoles = Array.isArray(payload.role) ? payload.role : [payload.role];
                const hasRequiredRole = roles.some(requiredRole => userRoles.includes(requiredRole));

                if (!hasRequiredRole) {
                    return res.status(403).json({
                        success: false,
                        message: 'Không có quyền truy cập'
                    });
                }
            }

            // Partner role has limited access - only see their own data
            const userRoles = Array.isArray(payload.role) ? payload.role : [payload.role];
            if (userRoles.includes('partner')) {
                req.partnerFilter = { partner_id: payload.partner_id };
            }

            next();
        } catch (error) {
            console.error('Auth middleware error:', error);

            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    message: 'Token đã hết hạn'
                });
            }

            if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({
                    success: false,
                    message: 'Token không hợp lệ'
                });
            }

            return res.status(401).json({
                success: false,
                message: 'Xác thực thất bại'
            });
        }
    };
};


