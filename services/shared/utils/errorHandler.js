const logger = require('./logger');

class AppError extends Error {
    constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // Log error
    logger.error('Error:', {
        message: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        ip: req.ip,
        user: req.user?.id
    });

    // Sequelize validation errors
    if (err.name === 'SequelizeValidationError') {
        const errors = err.errors.map(e => ({
            field: e.path,
            message: e.message
        }));
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu không hợp lệ',
            errors
        });
    }

    // Sequelize unique constraint errors
    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({
            success: false,
            message: 'Dữ liệu đã tồn tại',
            field: err.errors[0]?.path,
            code: 'UNIQUE_CONSTRAINT_ERROR'
        });
    }

    // Sequelize database errors
    if (err.name === 'SequelizeDatabaseError') {
        logger.error('Database error:', err);
        return res.status(500).json({
            success: false,
            message: 'Lỗi cơ sở dữ liệu',
            code: 'DATABASE_ERROR'
        });
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Token không hợp lệ',
            code: 'INVALID_TOKEN'
        });
    }

    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            message: 'Token đã hết hạn',
            code: 'TOKEN_EXPIRED'
        });
    }

    // AppError (operational errors)
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            code: err.code
        });
    }

    // File upload errors
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
            success: false,
            message: 'File quá lớn',
            code: 'FILE_TOO_LARGE'
        });
    }

    // Default error
    const statusCode = error.statusCode || err.status || 500;
    const message = error.message || 'Có lỗi xảy ra, vui lòng thử lại';

    res.status(statusCode).json({
        success: false,
        message,
        code: err.code || 'INTERNAL_ERROR',
        ...(err.errors && { errors: err.errors }),
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};

module.exports = {
    errorHandler,
    AppError
};

