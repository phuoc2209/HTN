const { Op } = require('sequelize');

module.exports = (models) => {
    const listDisciplinaryActions = async (req, res, next) => {
        try {
            const { userId, actionType, severity } = req.query;
            const whereClause = {};

            if (userId) whereClause.userId = userId;
            if (actionType) whereClause.actionType = actionType;
            if (severity) whereClause.severity = severity;

            const actions = await models.disciplinary_actions.findAll({
                where: whereClause,
                include: [
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email'] },
                    { model: models.users, as: 'issuer', attributes: ['id', 'name'] }
                ],
                order: [['actionDate', 'DESC']]
            });
            return res.json(actions);
        } catch (e) {
            next(e);
        }
    };

    const createDisciplinaryAction = async (req, res, next) => {
        try {
            req.body.issuedBy = req.user.id;
            const action = await models.disciplinary_actions.create(req.body);
            const created = await models.disciplinary_actions.findByPk(action.id, {
                include: [
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email'] },
                    { model: models.users, as: 'issuer', attributes: ['id', 'name'] }
                ]
            });
            return res.status(201).json(created);
        } catch (e) {
            next(e);
        }
    };

    const updateDisciplinaryAction = async (req, res, next) => {
        try {
            const { id } = req.params;
            const [updated] = await models.disciplinary_actions.update(req.body, { where: { id } });
            if (updated) {
                const action = await models.disciplinary_actions.findByPk(id, {
                    include: [
                        { model: models.users, as: 'employee', attributes: ['id', 'name', 'email'] },
                        { model: models.users, as: 'issuer', attributes: ['id', 'name'] }
                    ]
                });
                return res.json(action);
            }
            return res.status(404).json({ message: 'Disciplinary action not found' });
        } catch (e) {
            next(e);
        }
    };

    const acknowledgeDisciplinaryAction = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { acknowledgedByEmployee, appealNotes } = req.body;

            const action = await models.disciplinary_actions.findByPk(id);
            if (!action) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy kỷ luật' });
            }

            await action.update({
                acknowledgedByEmployee: acknowledgedByEmployee !== undefined ? acknowledgedByEmployee : true,
                acknowledgedAt: new Date(),
                appealNotes: appealNotes || action.appealNotes
            });

            const updated = await models.disciplinary_actions.findByPk(id, {
                include: [
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email'], required: false },
                    { model: models.users, as: 'issuer', attributes: ['id', 'name'], required: false }
                ]
            });

            return res.json({ success: true, data: updated });
        } catch (e) {
            console.error('Error acknowledging disciplinary action:', e);
            return res.status(500).json({
                success: false,
                message: 'Lỗi xác nhận kỷ luật',
                error: e.message
            });
        }
    };

    const deleteDisciplinaryAction = async (req, res, next) => {
        try {
            const { id } = req.params;
            const action = await models.disciplinary_actions.findByPk(id);

            if (!action) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy kỷ luật' });
            }

            await action.destroy();
            res.json({ success: true, message: 'Đã xóa kỷ luật thành công' });
        } catch (error) {
            return next(error);
        }
    };

    return {
        listDisciplinaryActions,
        createDisciplinaryAction,
        updateDisciplinaryAction,
        acknowledgeDisciplinaryAction,
        deleteDisciplinaryAction
    };
};










