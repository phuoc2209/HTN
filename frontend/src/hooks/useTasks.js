import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = '/api/it-support/tasks';

export const useTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchTasks = async (filters = {}) => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams(filters).toString();
            const response = await axios.get(`${API_BASE}?${params}`);
            setTasks(response.data);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch tasks');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getTaskById = async (id) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${API_BASE}/${id}`);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch task');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const createTask = async (taskData) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post(API_BASE, taskData);
            setTasks(prev => [response.data, ...prev]);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create task');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateTask = async (id, taskData) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.put(`${API_BASE}/${id}`, taskData);
            setTasks(prev => prev.map(t => t.id === id ? response.data : t));
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update task');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const confirmTask = async (id, action, note) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post(`${API_BASE}/${id}/confirm`, { action, note });
            setTasks(prev => prev.map(t => t.id === id ? response.data : t));
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to confirm task');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateProgress = async (id, progressNote, actualHours) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.put(`${API_BASE}/${id}/progress`, { progressNote, actualHours });
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update progress');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const completeTask = async (id, resultDescription, actualHours, attachments) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post(`${API_BASE}/${id}/complete`, {
                resultDescription,
                actualHours,
                attachments
            });
            setTasks(prev => prev.map(t => t.id === id ? response.data : t));
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to complete task');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const assignTask = async (id, assignedTo, note) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.put(`${API_BASE}/${id}/assign`, { assignedTo, note });
            setTasks(prev => prev.map(t => t.id === id ? response.data : t));
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to assign task');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const reassignTask = async (id, assignedTo, reason) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.put(`${API_BASE}/${id}/reassign`, { assignedTo, reason });
            setTasks(prev => prev.map(t => t.id === id ? response.data : t));
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reassign task');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getDashboard = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${API_BASE}/dashboard/stats`);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch dashboard');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getAvailableSupporters = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${API_BASE}/supporters/available`);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch supporters');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const exportToExcel = async (filters = {}) => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams(filters).toString();
            const response = await axios.get(`${API_BASE}/export/excel?${params}`, {
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `IT_Support_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to export');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        tasks,
        loading,
        error,
        fetchTasks,
        getTaskById,
        createTask,
        updateTask,
        confirmTask,
        updateProgress,
        completeTask,
        assignTask,
        reassignTask,
        getDashboard,
        getAvailableSupporters,
        exportToExcel
    };
};
