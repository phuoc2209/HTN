import { useState, useEffect } from 'react';

export default function OptimizedLoading({ children, isLoading, fallback = null }) {
    const [showContent, setShowContent] = useState(!isLoading);

    useEffect(() => {
        if (isLoading) {
            setShowContent(false);
            // Add a small delay to prevent flickering
            const timer = setTimeout(() => {
                setShowContent(true);
            }, 100);
            return () => clearTimeout(timer);
        } else {
            setShowContent(true);
        }
    }, [isLoading]);

    if (isLoading && !showContent) {
        return fallback || (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Đang tải...</span>
            </div>
        );
    }

    return children;
}









