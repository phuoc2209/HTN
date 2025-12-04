module.exports = (sequelize, DataTypes) => {
    const AttendanceSetting = sequelize.define('attendance_settings', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        settingKey: { type: DataTypes.STRING(100), allowNull: false, unique: true, field: 'setting_key' },
        settingValue: { type: DataTypes.TEXT, allowNull: false, field: 'setting_value' },
        description: { type: DataTypes.TEXT },
        isActive: { type: DataTypes.BOOLEAN, field: 'is_active', defaultValue: true }
    }, {
        tableName: 'attendance_settings',
        timestamps: true,
        indexes: [{ unique: true, fields: ['setting_key'] }]
    });

    return AttendanceSetting;
};

















