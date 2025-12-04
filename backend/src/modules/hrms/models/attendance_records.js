module.exports = (sequelize, DataTypes) => {
    const AttendanceRecord = sequelize.define('attendance_records', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
        date: { type: DataTypes.DATEONLY, allowNull: false },
        checkinTime: { type: DataTypes.TIME, field: 'checkin_time' },
        checkoutTime: { type: DataTypes.TIME, field: 'checkout_time' },
        location: { type: DataTypes.JSON, allowNull: true },
        deviceType: {
            type: DataTypes.ENUM('web', 'mobile', 'biometric', 'qr', 'rfid'),
            field: 'device_type',
            defaultValue: 'web'
        },
        workHours: { type: DataTypes.DECIMAL(4, 2), field: 'work_hours', defaultValue: 0 },
        overtimeHours: { type: DataTypes.DECIMAL(4, 2), field: 'overtime_hours', defaultValue: 0 },
        status: { type: DataTypes.ENUM('present', 'absent', 'leave', 'late', 'early'), defaultValue: 'absent' },
        note: { type: DataTypes.TEXT },
        otLimitCheck: { type: DataTypes.BOOLEAN, field: 'ot_limit_check', defaultValue: false },
        shiftId: { type: DataTypes.INTEGER, field: 'shift_id' }
    }, {
        tableName: 'attendance_records',
        timestamps: false,
        indexes: [
            { fields: ['user_id', 'date'], unique: true },
            { fields: ['date'] },
            { fields: ['status'] },
            { fields: ['shift_id'] },
            { fields: ['status', 'date'] }
        ]
    });

    AttendanceRecord.associate = (models) => {
        if (models.users) {
            AttendanceRecord.belongsTo(models.users, { foreignKey: 'userId', as: 'user' });
        }
        if (models.shifts) {
            AttendanceRecord.belongsTo(models.shifts, { foreignKey: 'shiftId', as: 'shift' });
        }
    };

    return AttendanceRecord;
};












