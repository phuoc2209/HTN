const { Op } = require('sequelize');

module.exports = (models) => {
    const listHolidays = async (req, res, next) => {
        try {
            const { year, holidayType } = req.query;
            const whereClause = {};

            if (year) {
                whereClause.holidayDate = {
                    [Op.between]: [`${year}-01-01`, `${year}-12-31`]
                };
            }
            if (holidayType) whereClause.holidayType = holidayType;

            const holidays = await models.holidays.findAll({
                where: whereClause,
                order: [['holidayDate', 'ASC']]
            });
            return res.json(holidays);
        } catch (e) {
            next(e);
        }
    };

    const createHoliday = async (req, res, next) => {
        try {
            const holiday = await models.holidays.create(req.body);
            return res.status(201).json(holiday);
        } catch (e) {
            next(e);
        }
    };

    const updateHoliday = async (req, res, next) => {
        try {
            const { id } = req.params;
            const [updated] = await models.holidays.update(req.body, { where: { id } });
            if (updated) {
                const holiday = await models.holidays.findByPk(id);
                return res.json(holiday);
            }
            return res.status(404).json({ message: 'Holiday not found' });
        } catch (e) {
            next(e);
        }
    };

    const deleteHoliday = async (req, res, next) => {
        try {
            const { id } = req.params;
            const deleted = await models.holidays.destroy({ where: { id } });
            if (deleted) {
                return res.status(204).send();
            }
            return res.status(404).json({ message: 'Holiday not found' });
        } catch (e) {
            next(e);
        }
    };

    return {
        listHolidays,
        createHoliday,
        updateHoliday,
        deleteHoliday
    };
};










