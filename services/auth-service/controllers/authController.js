const bcrypt = require('bcryptjs');
const { generateToken } = require('../../shared/utils/jwt');
const { AppError } = require('../../shared/utils/errorHandler');
const logger = require('../../shared/utils/logger');

module.exports = (models) => {
    const { users } = models;

    return {
        login: async (req, res, next) => {
            try {
                const { email, password } = req.body;

                // Find user
                const user = await users.findOne({ where: { email } });
                if (!user) {
                    throw new AppError('Email hoặc mật khẩu không đúng', 401, 'INVALID_CREDENTIALS');
                }

                // Check password
                const isValidPassword = await bcrypt.compare(password, user.password);
                if (!isValidPassword) {
                    throw new AppError('Email hoặc mật khẩu không đúng', 401, 'INVALID_CREDENTIALS');
                }

                // Check if user is active
                if (user.status !== 'active') {
                    throw new AppError('Tài khoản của bạn đã bị vô hiệu hóa', 403, 'ACCOUNT_DISABLED');
                }

                // Generate token
                const token = generateToken({
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    partner_id: user.partner_id
                });

                logger.info('User logged in', { userId: user.id, email: user.email });

                res.json({
                    success: true,
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        department_id: user.department_id
                    }
                });
            } catch (error) {
                next(error);
            }
        },

        me: async (req, res, next) => {
            try {
                const userId = req.user.id;
                const user = await users.findByPk(userId, {
                    attributes: { exclude: ['password'] },
                    include: [{
                        model: models.departments,
                        as: 'department',
                        attributes: ['id', 'name']
                    }]
                });

                if (!user) {
                    throw new AppError('Người dùng không tồn tại', 404, 'USER_NOT_FOUND');
                }

                res.json({
                    success: true,
                    user
                });
            } catch (error) {
                next(error);
            }
        },

        forgotPassword: async (req, res, next) => {
            try {
                const { email } = req.body;
                // Implementation from original authController
                // TODO: Copy full implementation
                res.json({
                    success: true,
                    message: 'Email đặt lại mật khẩu đã được gửi'
                });
            } catch (error) {
                next(error);
            }
        },

        resetPassword: async (req, res, next) => {
            try {
                // Implementation from original authController
                // TODO: Copy full implementation
                res.json({
                    success: true,
                    message: 'Mật khẩu đã được đặt lại'
                });
            } catch (error) {
                next(error);
            }
        },

        resendOTP: async (req, res, next) => {
            try {
                // Implementation from original authController
                // TODO: Copy full implementation
                res.json({
                    success: true,
                    message: 'Mã OTP mới đã được gửi'
                });
            } catch (error) {
                next(error);
            }
        }
    };
};










