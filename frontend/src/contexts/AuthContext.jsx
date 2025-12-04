import { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { apiFetch } from '../lib/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                console.log('🔍 AuthContext: Checking auth with token:', token);
                const res = await apiFetch('/auth/me');
                console.log('🔍 AuthContext: API response:', res);
                if (res.success) {
                    console.log('🔍 AuthContext: Setting user:', res.user);
                    console.log('🔍 AuthContext: User role:', res.user?.role);
                    setIsAuthenticated(true);
                    setUser(res.user);
                } else {
                    console.log('🔍 AuthContext: Auth failed, clearing token');
                    localStorage.removeItem('token');
                    setIsAuthenticated(false);
                    setUser(null);
                }
            } catch (e) {
                localStorage.removeItem('token');
                setIsAuthenticated(false);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []); // Empty dependency array - only run once

    const login = useCallback((token, userData) => {
        localStorage.setItem('token', token);
        setIsAuthenticated(true);
        setUser(userData);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setUser(null);
        window.location.href = '/auth/login';
    }, []);

    const value = useMemo(() => ({
        isAuthenticated,
        user,
        loading,
        login,
        logout
    }), [isAuthenticated, user, loading, login, logout]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
