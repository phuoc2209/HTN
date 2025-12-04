import { useAuth } from '../../contexts/AuthContext';
import Button from './UI/Button';

export default function Header() {
    const { user, logout } = useAuth();

    return (
        <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center">
                        <h1 className="text-xl font-bold text-gray-900">HTN Projects</h1>
                    </div>

                    <div className="flex items-center space-x-4">
                        {user && (
                            <div className="flex items-center space-x-3">
                                <div className="text-sm text-gray-700">
                                    Xin chào, <span className="font-medium">{user.name}</span>
                                </div>
                                <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                    {user.role}
                                </div>
                                <Button onClick={logout} variant="secondary" className="text-sm">
                                    Đăng xuất
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
