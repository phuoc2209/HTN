import { Link } from 'react-router-dom';
import Button from '../../components/shared/UI/Button';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="text-center">
                    <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-red-100 mb-6">
                        <span className="text-4xl">🔍</span>
                    </div>
                    <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Trang không tìm thấy</h2>
                    <p className="mt-2 text-sm text-gray-600 mb-8">
                        Xin lỗi, chúng tôi không thể tìm thấy trang bạn đang tìm kiếm.
                    </p>
                    <div className="space-y-4">
                        <Link to="/">
                            <Button className="w-full">
                                🏠 Về trang chủ
                            </Button>
                        </Link>
                        <Button
                            onClick={() => window.history.back()}
                            variant="secondary"
                            className="w-full"
                        >
                            ← Quay lại
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

