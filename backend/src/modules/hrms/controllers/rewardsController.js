const { Op } = require('sequelize');

module.exports = (models) => {
    const listRewards = async (req, res, next) => {
        try {
            const { userId, rewardType, awardDate } = req.query;
            const where = {};
            if (userId) where.userId = userId;
            if (rewardType) where.rewardType = rewardType;
            if (awardDate) where.awardDate = awardDate;

            const rewards = await models.rewards_recognitions.findAll({
                where,
                include: [
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email', 'employee_code'] },
                    { model: models.users, as: 'awarder', attributes: ['id', 'name', 'email'] }
                ],
                order: [['award_date', 'DESC']]
            });
            return res.json(rewards);
        } catch (e) {
            next(e);
        }
    };

    const createReward = async (req, res, next) => {
        try {
            const {
                userId,
                rewardType,
                title,
                description,
                awardDate,
                monetaryValue,
                certificateUrl,
                publicAnnouncement
            } = req.body;

            if (!userId || !rewardType || !title || !awardDate) {
                return res.status(400).json({ message: 'Missing required fields' });
            }

            const reward = await models.rewards_recognitions.create({
                userId,
                rewardType,
                title,
                description,
                awardDate,
                monetaryValue: monetaryValue ? parseFloat(monetaryValue) : 0,
                awardedBy: req.user.id,
                certificateUrl,
                publicAnnouncement: publicAnnouncement || false
            });

            const createdReward = await models.rewards_recognitions.findByPk(reward.id, {
                include: [
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email', 'employee_code'] },
                    { model: models.users, as: 'awarder', attributes: ['id', 'name', 'email'] }
                ]
            });

            return res.status(201).json(createdReward);
        } catch (e) {
            next(e);
        }
    };

    const updateReward = async (req, res, next) => {
        try {
            const { id } = req.params;
            const reward = await models.rewards_recognitions.findByPk(id);
            if (!reward) {
                return res.status(404).json({ message: 'Reward not found' });
            }

            await models.rewards_recognitions.update(req.body, { where: { id } });

            const updatedReward = await models.rewards_recognitions.findByPk(id, {
                include: [
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email', 'employee_code'] },
                    { model: models.users, as: 'awarder', attributes: ['id', 'name', 'email'] }
                ]
            });

            return res.json(updatedReward);
        } catch (e) {
            next(e);
        }
    };

    const deleteReward = async (req, res, next) => {
        try {
            const { id } = req.params;
            const deleted = await models.rewards_recognitions.destroy({ where: { id } });
            if (deleted) {
                return res.status(204).send();
            }
            return res.status(404).json({ message: 'Reward not found' });
        } catch (e) {
            next(e);
        }
    };

    return {
        listRewards,
        createReward,
        updateReward,
        deleteReward
    };
};






