import React from 'react';
import { useNavigate } from 'react-router-dom';
import TicketDetail from '../../components/attendance/TicketDetail';
import TicketForm from '../../components/attendance/TicketForm';
import { useTicket } from '../../hooks/useTicket';
import { useParams } from 'react-router-dom';

const TicketDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const {
        selectedTicket,
        ticketLogs,
        addTicketLog,
        updateTicketStatus,
        createTicket,
        fetchTicketDetail,
        fetchTicketLogs,
        loading
    } = useTicket();

    React.useEffect(() => {
        if (id && id !== 'new') {
            fetchTicketDetail(id);
            fetchTicketLogs(id);
        }
    }, [id]);

    const handleAddLog = async (ticketId, message) => {
        try {
            await addTicketLog(ticketId, message);
        } catch (error) {
            console.error('Lỗi thêm log:', error);
        }
    };

    const handleUpdateStatus = async (ticketId, status) => {
        try {
            await updateTicketStatus(ticketId, status);
        } catch (error) {
            console.error('Lỗi cập nhật trạng thái:', error);
        }
    };

    const handleAssign = async (ticketId, supporterId) => {
        try {
            // Logic phân công ticket
            console.log('Phân công ticket:', ticketId, supporterId);
        } catch (error) {
            console.error('Lỗi phân công:', error);
        }
    };

    const handleCreateTicket = async (formData) => {
        try {
            const newTicket = await createTicket(formData);
            navigate(`/it-support/tickets/${newTicket.id}`);
        } catch (error) {
            console.error('Lỗi tạo ticket:', error);
        }
    };

    if (id === 'new') {
        return (
            <div className="space-y-6">
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-6">Tạo Ticket Mới</h1>
                    <TicketForm
                        ticket={null}
                        onSubmit={handleCreateTicket}
                        onCancel={() => navigate('/it-support/tickets')}
                        users={[]}
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">Chi tiết Ticket</h1>

                <TicketDetail
                    ticket={selectedTicket}
                    logs={ticketLogs}
                    onAddLog={handleAddLog}
                    onUpdateStatus={handleUpdateStatus}
                    onAssign={handleAssign}
                    users={[]}
                />
            </div>
        </div>
    );
};

export default TicketDetailPage;







