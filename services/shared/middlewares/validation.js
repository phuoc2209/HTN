const { body, param, query, validationResult } = require('express-validator');
const { AppError } = require('../utils/errorHandler');

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(err => ({
            field: err.path,
            message: err.msg
        }));
        const error = new AppError('Dữ liệu không hợp lệ', 400, 'VALIDATION_ERROR');
        error.errors = errorMessages;
        throw error;
    }
    next();
};

// Common validation rules
const commonValidations = {
    id: param('id').isInt({ min: 1 }).withMessage('ID phải là số nguyên dương'),
    email: body('email').isEmail().normalizeEmail().withMessage('Email không hợp lệ'),
    password: body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
    name: body('name').trim().isLength({ min: 1, max: 255 }).withMessage('Tên không được để trống và không quá 255 ký tự'),
    amount: body('amount').isFloat({ min: 0 }).withMessage('Số tiền phải là số dương'),
    page: query('page').optional().isInt({ min: 1 }).withMessage('Page phải là số nguyên dương'),
    limit: query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit phải từ 1-100')
};

// Auth validations
const authValidations = {
    login: [
        commonValidations.email,
        body('password').notEmpty().withMessage('Mật khẩu không được để trống'),
        validate
    ]
};

// Extend AppError to include validation errors
class ValidationError extends AppError {
    constructor(message, errors) {
        super(message, 400, 'VALIDATION_ERROR');
        this.errors = errors;
    }
}

module.exports = {
    validate,
    commonValidations,
    authValidations,
    ValidationError,
    body,
    param,
    query
};

