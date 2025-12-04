module.exports = (models) => {
    const Permission = models.hr_permissions || models.HrPermission;
    const User = models.users || models.User;

    const list = async (req, res, next) => {
        try {
            const { userId } = req.query;
            const where = userId ? { user_id: userId } : {};

            const permissions = await Permission.findAll({
                where,
                include: [{
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email', 'role']
                }],
                order: [['user_id', 'ASC'], ['resource', 'ASC']]
            });

            return res.json(permissions);
        } catch (error) {
            return next(error);
        }
    };

    const assign = async (req, res, next) => {
        try {
            const payload = req.body;
            const [permission, created] = await Permission.findOrCreate({
                where: { user_id: payload.user_id, resource: payload.resource },
                defaults: {
                    can_view: payload.can_view ?? true,
                    can_edit: payload.can_edit ?? false,
                    can_approve: payload.can_approve ?? false,
                    created_by: req.user?.id
                }
            });

            if (!created) {
                await permission.update({
                    can_view: payload.can_view ?? permission.can_view,
                    can_edit: payload.can_edit ?? permission.can_edit,
                    can_approve: payload.can_approve ?? permission.can_approve
                });
            }

            return res.status(created ? 201 : 200).json(permission);
        } catch (error) {
            return next(error);
        }
    };

    const update = async (req, res, next) => {
        try {
            const { id } = req.params;
            const permission = await Permission.findByPk(id);
            if (!permission) {
                return res.status(404).json({ message: 'Không tìm thấy phân quyền' });
            }

            await permission.update(req.body);
            return res.json(permission);
        } catch (error) {
            return next(error);
        }
    };

    const remove = async (req, res, next) => {
        try {
            const { id } = req.params;
            const deleted = await Permission.destroy({ where: { id } });
            if (!deleted) {
                return res.status(404).json({ message: 'Không tìm thấy phân quyền' });
            }
            return res.status(204).send();
        } catch (error) {
            return next(error);
        }
    };

    const getMyPermissions = async (req, res, next) => {
        try {
            const permissions = await Permission.findAll({
                where: { user_id: req.user?.id },
                order: [['resource', 'ASC']]
            });
            return res.json(permissions);
        } catch (error) {
            return next(error);
        }
    };

    return {
        list,
        assign,
        update,
        remove,
        getMyPermissions
    };
};

