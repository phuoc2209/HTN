import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const makeDownload = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
};

export const useTicket = () => {
    const [tickets, setTickets] = useState([]);
    const [ticketLogs, setTicketLogs] = useState([]);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [loading, setLoading] = useState(false);

    const hasTickets = useMemo(() => tickets.length > 0, [tickets]);

    const withLoading = async (fn) => {
        setLoading(true);
        try {
            return await fn();
        } finally {
            setLoading(false);
        }
    };

    const fetchTickets = (params = {}) => withLoading(async () => {
        const response = await api.get('/it-support/tickets', { params });
        setTickets(Array.isArray(response.data) ? response.data : []);
    });

    const fetchTicketDetail = async (id) => {
        const response = await api.get(`/it-support/tickets/${id}`);
        setSelectedTicket(response.data);
        if (Array.isArray(response.data?.logs)) {
            setTicketLogs(response.data.logs);
        }
        return response.data;
    };

    const fetchTicketLogs = async (id) => {
        const response = await api.get(`/it-support/tickets/${id}`);
        const logs = Array.isArray(response.data?.logs) ? response.data.logs : [];
        setTicketLogs(logs);
        return logs;
    };

    const createTicket = async (payload) => {
        const response = await withLoading(() => api.post('/it-support/tickets', payload));
        await fetchTickets();
        return response.data;
    };

    const updateTicket = async (id, payload) => {
        const response = await withLoading(() => api.put(`/it-support/tickets/${id}`, payload));
        await fetchTickets();
        if (selectedTicket?.id === id) {
            setSelectedTicket(response.data);
        }
        return response.data;
    };

    const addTicketLog = async (ticketId, message, action = 'COMMENT') => {
        const response = await api.post(`/it-support/tickets/${ticketId}/logs`, { message, action });
        await fetchTicketLogs(ticketId);
        return response.data;
    };

    const updateTicketStatus = async (id, status, solutionText, customerComment) => {
        const response = await api.put(`/it-support/tickets/${id}/status`, { status, solutionText, customerComment });
        await fetchTickets();
        if (selectedTicket?.id === id) {
            setSelectedTicket(response.data);
        }
        return response.data;
    };

    const assignTicket = async (id, supporterId, assignedTo) => {
        const response = await api.put(`/it-support/tickets/${id}/assign`, { supporterId, assignedTo });
        await fetchTickets();
        if (selectedTicket?.id === id) {
            setSelectedTicket(response.data);
        }
        return response.data;
    };

    const closeTicket = (id, solutionText, customerComment) =>
        updateTicketStatus(id, 'closed', solutionText, customerComment);

    const exportTickets = async (params = {}) => {
        try {
            const response = await api.get('/it-support/tickets/export', {
                params,
                responseType: 'blob'
            });
            makeDownload(
                new Blob([response.data]),
                `ticket_log_${new Date().toISOString().split('T')[0]}.xlsx`
            );
        } catch (error) {
            console.error('Lỗi xuất báo cáo tickets:', error);
            throw error;
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    return {
        tickets,
        ticketLogs,
        selectedTicket,
        loading,
        hasTickets,
        createTicket,
        updateTicket,
        addTicketLog,
        updateTicketStatus,
        assignTicket,
        closeTicket,
        fetchTickets,
        fetchTicketDetail,
        fetchTicketLogs,
        exportTickets,
        setSelectedTicket
    };
};










