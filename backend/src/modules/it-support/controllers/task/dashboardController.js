const { Op } = require('sequelize');

module.exports = (models) => {
    const getDashboard = async (req, res, next) => {
        try {
            const isAdmin = req.user?.role?.includes('admin') || req.user?.role?.includes('it_support_admin');

            if (isAdmin) {
                const totalTasks = await models.tickets.count();
                const pendingConfirmation = await models.tickets.count({
                    where: { confirmationStatus: 'pending' }
                });
                const inProgress = await models.tickets.count({
                    where: { status: 'in_progress' }
                });
                const completed = await models.tickets.count({
                    where: { status: 'completed' }
                });
                const overdue = await models.tickets.count({
                    where: {
                        expectedCompletionDate: { [Op.lt]: new Date() },
                        status: { [Op.notIn]: ['completed', 'closed', 'cancelled'] }
                    }
                });

                return res.json({
                    totalTasks,
                    pendingConfirmation,
                    inProgress,
                    completed,
                    overdue
                });
            } else {
                const myTasks = await models.tickets.count({
                    where: { assignedTo: req.user?.id }
                });
                const pendingConfirmation = await models.tickets.count({
                    where: {
                        assignedTo: req.user?.id,
                        confirmationStatus: 'pending'
                    }
                });
                const inProgress = await models.tickets.count({
                    where: {
                        assignedTo: req.user?.id,
                        status: 'in_progress'
                    }
                });
                const completedToday = await models.tickets.count({
                    where: {
                        assignedTo: req.user?.id,
                        actualCompletionDate: {
                            [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
                        }
                    }
                });

                return res.json({
                    myTasks,
                    pendingConfirmation,
                    inProgress,
                    completedToday
                });
            }
        } catch (error) {
            console.error('Dashboard error:', error);
            next(error);
        }
    };

    return { getDashboard };
};
