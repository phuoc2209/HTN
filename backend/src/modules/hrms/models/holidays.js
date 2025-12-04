module.exports = (sequelize, DataTypes) => {
    const Holiday = sequelize.define('holidays', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        holidayName: { type: DataTypes.STRING(255), allowNull: false, field: 'holiday_name' },
        holidayDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'holiday_date' },
        holidayType: {
            type: DataTypes.ENUM('public', 'company', 'regional'),
            defaultValue: 'public',
            field: 'holiday_type'
        },
        isRecurring: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_recurring' },
        description: { type: DataTypes.TEXT },
        deletedAt: { type: DataTypes.DATE, field: 'deleted_at' }
    }, {
        tableName: 'holidays',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        paranoid: true,
        deletedAt: 'deleted_at',
        indexes: [
            { fields: ['holiday_date'] },
            { fields: ['holiday_type'] },
            { unique: true, fields: ['holiday_date', 'holiday_name'], name: 'unique_holiday' }
        ]
    });

    return Holiday;
};









