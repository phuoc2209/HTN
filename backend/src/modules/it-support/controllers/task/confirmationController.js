module.exports = (models) => {
    const confirmTask = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { action, note } = req.body;

            const ticket = await models.tickets.findByPk(id);
            if (!ticket) return res.status(404).json({ message: 'Task not found' });

            if (ticket.assignedTo !== req.user?.id) {
                return res.status(403).json({ message: 'Only assigned user can confirm' });
            }

            if (ticket.confirmationStatus !== 'pending') {
                return res.status(400).json({ message: 'Task already confirmed' });
            }

            const updateData = {
                confirmationStatus: action === 'accept' ? 'accepted' : 'rejected',
                confirmedAt: new Date(),
                lastUpdatedBy: req.user?.id
            };

            if (action === 'accept') {
                updateData.status = 'in_progress';
                updateData.startedAt = new Date();
            } else {
                updateData.rejectionReason = note;
                updateData.status = 'new';
            }

            await models.tickets.update(updateData, { where: { id } });

            await models.ticket_logs.create({
                ticketId: id,
                userId: req.user?.id,
                action: action === 'accept' ? 'ACCEPT' : 'REJECT',
                message: action === 'accept' ? 'Task accepted' : `Task rejected: ${note}`,
                timestamp: new Date()
            });

            const updated = await models.tickets.findByPk(id, {
                include: [
                    { model: models.users, as: 'owner' },
                    { model: models.users, as: 'assignedUser' }
                ]
            });

            return res.json(updated);
        } catch (error) {
            console.error('Confirm task error:', error);
            next(error);
        }
    };

    const updateProgress = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { progressNote, actualHours } = req.body;

            const ticket = await models.tickets.findByPk(id);
            if (!ticket) return res.status(404).json({ message: 'Task not found' });

            if (ticket.assignedTo !== req.user?.id) {
                return res.status(403).json({ message: 'Only assigned user can update progress' });
            }

            if (actualHours) {
                await models.tickets.update(
                    { actualHours, lastUpdatedBy: req.user?.id },
                    { where: { id } }
                );
            }

            await models.ticket_logs.create({
                ticketId: id,
                userId: req.user?.id,
                action: 'PROGRESS_UPDATE',
                message: progressNote,
                timestamp: new Date()
            });

            const updated = await models.tickets.findByPk(id, {
                include: [{ model: models.users, as: 'assignedUser' }]
            });

            return res.json(updated);
        } catch (error) {
            console.error('Update progress error:', error);
            next(error);
        }
    };

    const completeTask = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { resultDescription, actualHours, attachments } = req.body;

            const ticket = await models.tickets.findByPk(id);
            if (!ticket) return res.status(404).json({ message: 'Task not found' });

            if (ticket.assignedTo !== req.user?.id) {
                return res.status(403).json({ message: 'Only assigned user can complete task' });
            }

            await models.tickets.update({
                status: 'completed',
                actualCompletionDate: new Date(),
                solutionText: resultDescription,
                actualHours,
                attachments,
                confirmerId: ticket.ticketOwnerId,
                lastUpdatedBy: req.user?.id
            }, { where: { id } });

            await models.ticket_logs.create({
                ticketId: id,
                userId: req.user?.id,
                action: 'COMPLETE',
                message: 'Task completed',
                timestamp: new Date()
            });

            const updated = await models.tickets.findByPk(id, {
                include: [
                    { model: models.users, as: 'owner' },
                    { model: models.users, as: 'assignedUser' }
                ]
            });

            return res.json(updated);
        } catch (error) {
            console.error('Complete task error:', error);
            next(error);
        }
    };

    return { confirmTask, updateProgress, completeTask };
};
