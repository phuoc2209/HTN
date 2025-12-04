module.exports = (models) => {
    const assign = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { assignedTo, note } = req.body;

            await models.tickets.update({
                assignedTo,
                supporterId: assignedTo,
                assignedAt: new Date(),
                assignedBy: req.user?.id,
                status: 'assigned',
                confirmationStatus: 'pending',
                lastUpdatedBy: req.user?.id
            }, { where: { id } });

            await models.ticket_logs.create({
                ticketId: id,
                userId: req.user?.id,
                action: 'ASSIGN',
                message: note || `Assigned to user ${assignedTo}`,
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
            console.error('Assign task error:', error);
            next(error);
        }
    };

    const reassign = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { assignedTo, reason } = req.body;

            await models.tickets.update({
                assignedTo,
                supporterId: assignedTo,
                assignedAt: new Date(),
                assignedBy: req.user?.id,
                confirmationStatus: 'pending',
                rejectionReason: null,
                lastUpdatedBy: req.user?.id
            }, { where: { id } });

            await models.ticket_logs.create({
                ticketId: id,
                userId: req.user?.id,
                action: 'REASSIGN',
                message: reason || `Reassigned to user ${assignedTo}`,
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
            console.error('Reassign task error:', error);
            next(error);
        }
    };

    const getAvailableSupporters = async (req, res, next) => {
        try {
            const supporters = await models.users.findAll({
                where: { isSupporter: true },
                attributes: ['id', 'name', 'email', 'supporterSkills'],
                order: [['name', 'ASC']]
            });

            // Get workload for each supporter
            const supportersWithWorkload = await Promise.all(
                supporters.map(async (supporter) => {
                    const workload = await models.tickets.count({
                        where: {
                            assignedTo: supporter.id,
                            status: { [models.Sequelize.Op.in]: ['assigned', 'in_progress'] }
                        }
                    });

                    return {
                        ...supporter.toJSON(),
                        currentWorkload: workload
                    };
                })
            );

            return res.json(supportersWithWorkload);
        } catch (error) {
            console.error('Get supporters error:', error);
            next(error);
        }
    };

    return { assign, reassign, getAvailableSupporters };
};
