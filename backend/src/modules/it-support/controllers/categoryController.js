module.exports = (models) => {
    const TicketCategory = models.TicketCategory || models.ticket_categories;

    // List categories
    const listCategories = async (req, res, next) => {
        try {
            const { is_active } = req.query;
            const where = {};

            if (is_active !== undefined) {
                where.is_active = is_active === 'true';
            }

            const categories = await TicketCategory.findAll({
                where,
                include: [
                    { model: TicketCategory, as: 'parent', attributes: ['id', 'name'] },
                    { model: TicketCategory, as: 'children', attributes: ['id', 'name', 'sla_hours'] }
                ],
                order: [['name', 'ASC']]
            });

            res.json(categories);
        } catch (error) {
            next(error);
        }
    };

    // Create category
    const createCategory = async (req, res, next) => {
        try {
            const { name, description, parent_id, sla_hours } = req.body;

            const category = await TicketCategory.create({
                name,
                description,
                parent_id,
                sla_hours: sla_hours || 24
            });

            res.status(201).json(category);
        } catch (error) {
            next(error);
        }
    };

    // Update category
    const updateCategory = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { name, description, parent_id, sla_hours, is_active } = req.body;

            const category = await TicketCategory.findByPk(id);
            if (!category) {
                return res.status(404).json({ message: 'Category không tồn tại' });
            }

            await category.update({ name, description, parent_id, sla_hours, is_active });
            res.json(category);
        } catch (error) {
            next(error);
        }
    };

    // Delete category
    const deleteCategory = async (req, res, next) => {
        try {
            const { id } = req.params;

            const category = await TicketCategory.findByPk(id);
            if (!category) {
                return res.status(404).json({ message: 'Category không tồn tại' });
            }

            // Soft delete by setting is_active = false
            await category.update({ is_active: false });
            res.json({ message: 'Category đã được xóa' });
        } catch (error) {
            next(error);
        }
    };

    return {
        listCategories,
        createCategory,
        updateCategory,
        deleteCategory
    };
};
