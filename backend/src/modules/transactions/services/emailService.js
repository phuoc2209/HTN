const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        console.log('EmailService: Initializing with config:');
        console.log('EMAIL_HOST:', process.env.EMAIL_HOST);
        console.log('EMAIL_PORT:', process.env.EMAIL_PORT);
        console.log('EMAIL_USER:', process.env.EMAIL_USER);
        console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '***hidden***' : 'NOT SET');

        this.transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.EMAIL_PORT) || 587,
            secure: process.env.EMAIL_PORT == 465, // true for 465, false for other ports
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }

    async sendOTP(email, otpCode, type = 'password_reset') {
        try {
            console.log('EmailService: Starting to send OTP email to:', email);
            console.log('EmailService: OTP code:', otpCode);
            console.log('EmailService: Type:', type);
            const subject = 'Đặt lại mật khẩu - HTN Cashflow';

            const html = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <title>${subject}</title>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
                        .otp-code { 
                            background: #1f2937; 
                            color: white; 
                            padding: 15px 30px; 
                            font-size: 24px; 
                            font-weight: bold; 
                            text-align: center; 
                            border-radius: 6px; 
                            letter-spacing: 3px; 
                            margin: 20px 0;
                        }
                        .warning { 
                            background: #fef3c7; 
                            border: 1px solid #f59e0b; 
                            color: #92400e; 
                            padding: 15px; 
                            border-radius: 6px; 
                            margin: 20px 0;
                        }
                        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🏦 HTN Cashflow System</h1>
                            <p>Đặt lại mật khẩu</p>
                        </div>
                        
                        <div class="content">
                            <h2>Xin chào!</h2>
                            <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Vui lòng sử dụng mã xác thực bên dưới:</p>
                            
                            <div class="otp-code">
                                ${otpCode}
                            </div>
                            
                            <div class="warning">
                                ⚠️ <strong>Lưu ý quan trọng:</strong>
                                <ul style="margin: 10px 0; padding-left: 20px;">
                                    <li>Mã này có hiệu lực trong <strong>5 phút</strong></li>
                                    <li>Mỗi mã chỉ có thể sử dụng <strong>1 lần</strong></li>
                                    <li>Không chia sẻ mã này với bất kỳ ai</li>
                                    <li>Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email</li>
                                </ul>
                            </div>
                            
                            <p>Nếu bạn gặp vấn đề, vui lòng liên hệ với đội ngũ hỗ trợ.</p>
                            
                            <p>Trân trọng,<br>
                            <strong>Đội ngũ HTN Cashflow System</strong></p>
                        </div>
                        
                        <div class="footer">
                            <p>Email này được gửi tự động, vui lòng không trả lời.</p>
                            <p>© 2025 HTN. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            const mailOptions = {
                from: process.env.EMAIL_FROM || 'HTN Cashflow System <noreply@htn.com>',
                to: email,
                subject: subject,
                html: html
            };

            const result = await this.transporter.sendMail(mailOptions);
            console.log('Email sent successfully:', result.messageId);
            return { success: true, messageId: result.messageId };
        } catch (error) {
            console.error('EmailService: Error sending email:', error);
            console.error('EmailService: Error details:', {
                message: error.message,
                code: error.code,
                stack: error.stack
            });
            return { success: false, error: error.message };
        }
    }

    async sendWelcomeEmail(email, name) {
        try {
            const html = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <title>Chào mừng đến với HTN Cashflow</title>
                    <style>
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                        .header { background: #059669; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
                        .feature { margin: 15px 0; padding: 15px; background: white; border-radius: 6px; border-left: 4px solid #2563eb; }
                        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>🎉 Chào mừng ${name}!</h1>
                            <p>Tài khoản của bạn đã được kích hoạt thành công</p>
                        </div>
                        
                        <div class="content">
                            <h2>Xin chào ${name},</h2>
                            <p>Cảm ơn bạn đã tham gia hệ thống quản lý dòng tiền HTN Cashflow! Tài khoản của bạn đã được xác thực và sẵn sàng sử dụng.</p>
                            
                            <h3>🚀 Các tính năng chính:</h3>
                            <div class="feature">
                                <strong>📤 Import Sao kê ACB:</strong> Tự động import và xử lý dữ liệu ngân hàng
                            </div>
                            <div class="feature">
                                <strong>🤖 Quy tắc Tự động:</strong> Gán giao dịch tự động theo quy tắc
                            </div>
                            <div class="feature">
                                <strong>📊 Báo cáo P&L:</strong> Theo dõi lợi nhuận theo dự án
                            </div>
                            <div class="feature">
                                <strong>👥 Quản lý Dự án:</strong> Quản lý và theo dõi các dự án
                            </div>
                            
                            <p style="text-align: center; margin: 30px 0;">
                                <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" 
                                   style="background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                                    Đăng nhập ngay
                                </a>
                            </p>
                            
                            <p>Nếu bạn có bất kỳ câu hỏi nào, đừng ngần ngại liên hệ với đội ngũ hỗ trợ.</p>
                            
                            <p>Trân trọng,<br>
                            <strong>Đội ngũ HTN Cashflow System</strong></p>
                        </div>
                        
                        <div class="footer">
                            <p>© 2025 HTN. All rights reserved.</p>
                        </div>
                    </div>
                </body>
                </html>
            `;

            const mailOptions = {
                from: process.env.EMAIL_FROM || 'HTN Cashflow System <noreply@htn.com>',
                to: email,
                subject: '🎉 Chào mừng đến với HTN Cashflow System',
                html: html
            };

            const result = await this.transporter.sendMail(mailOptions);
            console.log('Welcome email sent successfully:', result.messageId);
            return { success: true, messageId: result.messageId };
        } catch (error) {
            console.error('Error sending welcome email:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = EmailService;
