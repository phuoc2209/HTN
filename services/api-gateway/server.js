const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { verifyToken } = require('../shared/utils/jwt');
const logger = require('../shared/utils/logger');
require('dotenv').config();

const app = express();
const PORT = process.env.GATEWAY_PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://sale.htn-solutions.com',
        'https://sale.htn-solutions.com'
    ],
    credentials: true
}));
app.use(express.json());
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Service URLs
const SERVICES = {
    auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
    transactions: process.env.TRANSACTIONS_SERVICE_URL || 'http://localhost:3002',
    attendance: process.env.ATTENDANCE_SERVICE_URL || 'http://localhost:3003',
    hr: process.env.HR_SERVICE_URL || 'http://localhost:3004',
    itsupport: process.env.ITSUPPORT_SERVICE_URL || 'http://localhost:3005'
};

// Auth middleware
const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'Token không được cung cấp' });
        }

        const token = authHeader.slice(7);
        const payload = verifyToken(token);
        req.user = payload;
        
        // Add user info to headers for services
        req.headers['x-user-id'] = payload.id;
        req.headers['x-user-role'] = Array.isArray(payload.role) ? payload.role.join(',') : payload.role;
        
        next();
    } catch (error) {
        logger.error('Auth error:', error);
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token đã hết hạn' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ success: false, message: 'Token không hợp lệ' });
        }
        return res.status(401).json({ success: false, message: 'Xác thực thất bại' });
    }
};

// Auth routes (no auth required)
app.use('/api/auth', createProxyMiddleware({
    target: SERVICES.auth,
    changeOrigin: true,
    pathRewrite: { '^/api/auth': '/api/auth' },
    onError: (err, req, res) => {
        logger.error('Auth service error:', err);
        res.status(502).json({ success: false, message: 'Auth service không khả dụng' });
    }
}));

// Protected routes
app.use('/api/transactions', authenticate, createProxyMiddleware({
    target: SERVICES.transactions,
    changeOrigin: true,
    pathRewrite: { '^/api/transactions': '/api/transactions' },
    onError: (err, req, res) => {
        logger.error('Transactions service error:', err);
        res.status(502).json({ success: false, message: 'Transactions service không khả dụng' });
    }
}));

app.use('/api/attendance', authenticate, createProxyMiddleware({
    target: SERVICES.attendance,
    changeOrigin: true,
    pathRewrite: { '^/api/attendance': '/api/attendance' },
    onError: (err, req, res) => {
        logger.error('Attendance service error:', err);
        res.status(502).json({ success: false, message: 'Attendance service không khả dụng' });
    }
}));

app.use('/api/payroll', authenticate, createProxyMiddleware({
    target: SERVICES.attendance,
    changeOrigin: true,
    pathRewrite: { '^/api/payroll': '/api/payroll' },
    onError: (err, req, res) => {
        logger.error('Attendance service error:', err);
        res.status(502).json({ success: false, message: 'Attendance service không khả dụng' });
    }
}));

app.use('/api/compliance', authenticate, createProxyMiddleware({
    target: SERVICES.attendance,
    changeOrigin: true,
    pathRewrite: { '^/api/compliance': '/api/compliance' },
    onError: (err, req, res) => {
        logger.error('Attendance service error:', err);
        res.status(502).json({ success: false, message: 'Attendance service không khả dụng' });
    }
}));

app.use('/api/hr', authenticate, createProxyMiddleware({
    target: SERVICES.hr,
    changeOrigin: true,
    pathRewrite: { '^/api/hr': '/api/hr' },
    onError: (err, req, res) => {
        logger.error('HR service error:', err);
        res.status(502).json({ success: false, message: 'HR service không khả dụng' });
    }
}));

app.use('/api/it-support', authenticate, createProxyMiddleware({
    target: SERVICES.itsupport,
    changeOrigin: true,
    pathRewrite: { '^/api/it-support': '/api/it-support' },
    onError: (err, req, res) => {
        logger.error('IT Support service error:', err);
        res.status(502).json({ success: false, message: 'IT Support service không khả dụng' });
    }
}));

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err, req, res, next) => {
    logger.error('Gateway error:', err);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra tại Gateway' });
});

app.listen(PORT, () => {
    logger.info(`API Gateway running on port ${PORT}`);
    logger.info('Service endpoints:', JSON.stringify(SERVICES, null, 2));
});

