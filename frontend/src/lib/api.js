// Axios instance for easier API calls
import axios from 'axios';

// Auto-detect environment and set appropriate API base URL
const getApiBase = () => {
    // Check if we're in development (localhost)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        return import.meta.env.VITE_API_BASE || 'http://localhost:3000/api';
    }

    // Production environment
    return import.meta.env.VITE_API_BASE || 'https://sale.htn-solutions.com/api';
};

export const API_BASE = getApiBase();

export async function apiFetch(path, options = {}) {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}${path}`, {
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...(options.headers || {})
        },
        credentials: 'include',
        ...options,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export async function uploadFile(path, file, fields = {}) {
    const token = localStorage.getItem('token');
    const form = new FormData();
    Object.entries(fields).forEach(([k, v]) => form.append(k, v));
    form.append('file', file);
    const res = await fetch(`${API_BASE}${path}`, {
        method: 'POST',
        body: form,
        credentials: 'include',
        headers: {
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

const api = axios.create({
    baseURL: API_BASE,
    timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
let hasRedirectedForAuth = false;
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response?.status === 401) {
            const currentPath = window.location?.pathname || '';
            const isOnAuth = currentPath.startsWith('/auth');
            // Xóa token để trạng thái auth đồng bộ
            localStorage.removeItem('token');
            // Tránh vòng lặp reload: chỉ redirect nếu không ở trang auth và chưa redirect trước đó
            if (!isOnAuth && !hasRedirectedForAuth) {
                hasRedirectedForAuth = true;
                window.location.href = '/auth/login';
                return; // Ngắt sớm
            }
        }
        return Promise.reject(error);
    }
);

export { api };


