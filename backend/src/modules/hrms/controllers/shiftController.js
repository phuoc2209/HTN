module.exports = (models) => {
    const Shift = models.Shift || models.shifts;

    const list = async (req, res) => {
        try {
            const shifts = await Shift.findAll({ order: [['startTime', 'ASC']] });
            return res.json(shifts);
        } catch (error) {
            console.error('Error fetching shifts:', error);
            return res.json([]);
        }
    };

    const create = async (req, res) => {
        try {
            const shift = await Shift.create(req.body);
            return res.status(201).json(shift);
        } catch (error) {
            console.error('Error creating shift:', error);
            return res.status(500).json({ message: 'Failed to create shift', error: error.message });
        }
    };

    const update = async (req, res, next) => {
        try {
            const { id } = req.params;
            const [updated] = await Shift.update(req.body, { where: { id } });
            if (!updated) {
                return res.status(404).json({ message: 'Shift not found' });
            }
            const shift = await Shift.findByPk(id);
            return res.json(shift);
        } catch (error) {
            return next(error);
        }
    };

    const remove = async (req, res, next) => {
        try {
            const { id } = req.params;
            const deleted = await Shift.destroy({ where: { id } });
            if (!deleted) {
                return res.status(404).json({ message: 'Shift not found' });
            }
            return res.json({ message: 'Shift deleted successfully' });
        } catch (error) {
            return next(error);
        }
    };

    return { list, create, update, delete: remove };
};










