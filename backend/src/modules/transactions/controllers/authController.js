const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { generateToken, verifyToken } = require('../../../config/jwt');
const EmailService = require('../services/emailService');
const otpService = require('../services/otpService');




exports.resendOTP = async (req, res) => {
    try {
        const { email, type = 'password_reset' } = req.body;
        const { users } = req.models;

        // Check if user exists
        const user = await users.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy tài khoản với email này'
            });
        }

        // Only allow password_reset type now
        if (type !== 'password_reset') {
            return res.status(400).json({
                success: false,
                message: 'Loại OTP không hợp lệ'
            });
        }

        // Invalidate old OTPs
        otpService.invalidateOTP(email, type);

        // Generate new OTP
        const otpCode = otpService.createOTP(email, type, user.id);

        // Send OTP email
        const emailService = new EmailService();
        const emailResult = await emailService.sendOTP(email, otpCode, type);

        if (!emailResult.success) {
            console.error('Failed to send OTP email:', emailResult.error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi gửi email xác thực'
            });
        }

        return res.json({
            success: true,
            message: 'Mã OTP mới đã được gửi đến email của bạn'
        });
    } catch (error) {
        console.error('Resend OTP error:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi gửi lại mã OTP'
        });
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const { users } = req.models;

        // Check if user exists
        const user = await users.findOne({ where: { email } });
        if (!user) {
            // Don't reveal if email exists or not for security
            return res.json({
                success: true,
                message: 'Nếu email tồn tại trong hệ thống, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu'
            });
        }

        // Invalidate old password reset OTPs
        otpService.invalidateOTP(email, 'password_reset');

        // Generate new OTP
        const otpCode = otpService.createOTP(email, 'password_reset', user.id);

        // Send OTP email
        const emailService = new EmailService();
        const emailResult = await emailService.sendOTP(email, otpCode, 'password_reset');

        if (!emailResult.success) {
            console.error('Failed to send password reset email:', emailResult.error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi gửi email đặt lại mật khẩu'
            });
        }

        return res.json({
            success: true,
            message: 'Nếu email tồn tại trong hệ thống, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu'
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi xử lý yêu cầu đặt lại mật khẩu'
        });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { email, otp_code, new_password } = req.body;
        const { users } = req.models;

        // Verify OTP using otpService
        const otpResult = otpService.verifyOTP(email, otp_code, 'password_reset');

        if (!otpResult.valid) {
            return res.status(400).json({
                success: false,
                message: otpResult.message
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(new_password, 10);

        // Update user password
        await users.update(
            { password: hashedPassword },
            { where: { id: otpResult.userId } }
        );

        return res.json({
            success: true,
            message: 'Mật khẩu đã được đặt lại thành công'
        });
    } catch (error) {
        console.error('Reset password error:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi đặt lại mật khẩu'
        });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email và mật khẩu là bắt buộc'
            });
        }

        const { users } = req.models;

        console.log('🔍 Login attempt for email:', email);
        const user = await users.findOne({ where: { email } });
        console.log('🔍 User found:', user ? 'YES' : 'NO');

        if (user) {
            console.log('🔍 User data:', {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                status: user.status
            });
        }

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Email hoặc mật khẩu không đúng'
            });
        }

        // Check password using bcrypt
        console.log('🔍 Checking password...');
        const isValidPassword = await bcrypt.compare(password, user.password);
        console.log('🔍 Password valid:', isValidPassword);

        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Email hoặc mật khẩu không đúng'
            });
        }

        // Check if user is active
        if (user.status !== 'active') {
            return res.status(401).json({
                success: false,
                message: 'Tài khoản chưa được xác thực email. Vui lòng kiểm tra email và xác thực tài khoản.'
            });
        }

        const token = generateToken({
            id: user.id,
            role: user.role, // user.role is now an array
            name: user.name,
            email: user.email,
            partner_id: user.partner_id
        });

        return res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                role: user.role, // user.role is now an array
                email: user.email,
                partner_id: user.partner_id
            }
        });
    } catch (e) {
        console.error('Login error:', e);
        return res.status(500).json({
            success: false,
            message: 'Lỗi đăng nhập'
        });
    }
};

exports.me = async (req, res) => {
    try {
        console.log('🔍 Me endpoint called, req.user:', req.user);
        const { users } = req.models;
        const user = await users.findByPk(req.user.id);
        console.log('🔍 User found in me:', user ? 'YES' : 'NO');

        if (user) {
            console.log('🔍 User data in me:', {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                partner_id: user.partner_id
            });
        }

        if (!user) return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });

        const responseData = {
            success: true,
            user: {
                id: user.id,
                name: user.name,
                role: user.role,
                email: user.email,
                partner_id: user.partner_id
            }
        };

        console.log('🔍 Me endpoint response:', responseData);
        return res.json(responseData);
    } catch (e) {
        console.error('🔍 Me endpoint error:', e);
        return res.status(500).json({ success: false, message: 'Lỗi tải thông tin người dùng' });
    }
};