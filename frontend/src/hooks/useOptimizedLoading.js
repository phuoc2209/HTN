import { useState, useEffect, useRef } from 'react';

export function useOptimizedLoading(initialLoading = false) {
    const [loading, setLoading] = useState(initialLoading);
    const [isInitialLoad, setIsInitialLoad] = useState(true);
    const timeoutRef = useRef(null);

    useEffect(() => {
        if (loading) {
            // Clear any existing timeout
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            // Set a minimum loading time to prevent flickering
            timeoutRef.current = setTimeout(() => {
                setIsInitialLoad(false);
            }, 200);
        } else {
            setIsInitialLoad(false);
        }

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [loading]);

    const setLoadingState = (newLoading) => {
        setLoading(newLoading);
        if (newLoading) {
            setIsInitialLoad(true);
        }
    };

    return {
        loading,
        isInitialLoad,
        setLoading: setLoadingState
    };
}









