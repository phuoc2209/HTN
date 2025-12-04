import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import Button from '../../components/shared/UI/Button';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('info');
    const [showResetForm, setShowResetForm] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const res = await apiFetch('/auth/forgot-password', {
                method: 'POST',
                body: JSON.stringify({ email })
            });

            if (res.success) {
                setMessageType('success');
                setMessage(res.message);
                setShowResetForm(true);
            } else {
                setMessageType('error');
                setMessage(res.message);
            }
        } catch (error) {
            setMessageType('error');
            setMessage('Lỗi gửi email đặt lại mật khẩu. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    if (showResetForm) {
        return (
            <ResetPasswordForm
                email={email}
                onBack={() => setShowResetForm(false)}
            />
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
                        <span className="text-2xl">🔐</span>
                    </div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Quên mật khẩu
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Nhập email của bạn để nhận hướng dẫn đặt lại mật khẩu
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                            Email *
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                            placeholder="Nhập địa chỉ email"
                        />
                    </div>

                    {message && (
                        <div className={`p-4 rounded-lg ${messageType === 'success'
                            ? 'bg-green-50 text-green-800 border border-green-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                            }`}>
                            {message}
                        </div>
                    )}

                    <div>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                        >
                            {loading ? 'Đang gửi...' : 'Gửi Email Đặt Lại Mật Khẩu'}
                        </Button>
                    </div>

                    <div className="text-center">
                        <p className="text-sm text-gray-600">
                            Nhớ mật khẩu?{' '}
                            <Link to="/auth/login" className="font-medium text-blue-600 hover:text-blue-500">
                                Đăng nhập ngay
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}

function ResetPasswordForm({ email, onBack }) {
    const navigate = useNavigate();
    const [otpCode, setOtpCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('info');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        // Validation
        if (newPassword !== confirmPassword) {
            setMessageType('error');
            setMessage('Mật khẩu xác nhận không khớp');
            setLoading(false);
            return;
        }

        if (newPassword.length < 6) {
            setMessageType('error');
            setMessage('Mật khẩu phải có ít nhất 6 ký tự');
            setLoading(false);
            return;
        }

        if (otpCode.length !== 6) {
            setMessageType('error');
            setMessage('Mã OTP phải có 6 chữ số');
            setLoading(false);
            return;
        }

        try {
            const res = await apiFetch('/auth/reset-password', {
                method: 'POST',
                body: JSON.stringify({
                    email,
                    otp_code: otpCode,
                    new_password: newPassword
                })
            });

            if (res.success) {
                setMessageType('success');
                setMessage(res.message);
                setTimeout(() => {
                    navigate('/auth/login');
                }, 2000);
            } else {
                setMessageType('error');
                setMessage(res.message);
            }
        } catch (error) {
            setMessageType('error');
            setMessage('Lỗi đặt lại mật khẩu. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        setLoading(true);
        try {
            const res = await apiFetch('/auth/resend-otp', {
                method: 'POST',
                body: JSON.stringify({
                    email,
                    type: 'password_reset'
                })
            });

            if (res.success) {
                setMessageType('success');
                setMessage('Mã OTP mới đã được gửi đến email của bạn');
            } else {
                setMessageType('error');
                setMessage(res.message);
            }
        } catch (error) {
            setMessageType('error');
            setMessage('Lỗi gửi lại mã OTP');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8">
                <div>
                    <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-green-100">
                        <span className="text-2xl">🔑</span>
                    </div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        Đặt lại mật khẩu
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Nhập mã OTP và mật khẩu mới
                    </p>
                    <p className="mt-1 text-center text-sm font-medium text-blue-600">
                        {email}
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
                                Mã xác thực (OTP) *
                            </label>
                            <input
                                id="otp"
                                type="text"
                                required
                                maxLength="6"
                                value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm text-center text-lg tracking-widest"
                                placeholder="000000"
                            />
                        </div>

                        <div>
                            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                                Mật khẩu mới *
                            </label>
                            <input
                                id="newPassword"
                                name="newPassword"
                                type="password"
                                required
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                                placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                            />
                        </div>

                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                                Xác nhận mật khẩu mới *
                            </label>
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                                placeholder="Nhập lại mật khẩu mới"
                            />
                        </div>
                    </div>

                    {message && (
                        <div className={`p-4 rounded-lg ${messageType === 'success'
                            ? 'bg-green-50 text-green-800 border border-green-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                            }`}>
                            {message}
                        </div>
                    )}

                    <div className="space-y-3">
                        <Button
                            type="submit"
                            disabled={loading || otpCode.length !== 6 || !newPassword || !confirmPassword}
                            className="w-full"
                        >
                            {loading ? 'Đang đặt lại...' : 'Đặt lại mật khẩu'}
                        </Button>

                        <Button
                            type="button"
                            onClick={handleResendOTP}
                            disabled={loading}
                            variant="secondary"
                            className="w-full"
                        >
                            Gửi lại mã OTP
                        </Button>

                        <Button
                            type="button"
                            onClick={onBack}
                            variant="secondary"
                            className="w-full"
                        >
                            Quay lại
                        </Button>
                    </div>
                </form>

                <div className="text-center">
                    <p className="text-xs text-gray-500">
                        Không nhận được email? Kiểm tra thư mục spam hoặc{' '}
                        <button
                            onClick={handleResendOTP}
                            className="font-medium text-blue-600 hover:text-blue-500"
                        >
                            gửi lại
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}

