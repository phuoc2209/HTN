module.exports = (sequelize, DataTypes) => {
    const Shift = sequelize.define('shifts', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        name: { type: DataTypes.STRING(100), allowNull: false },
        startTime: { type: DataTypes.TIME, allowNull: false, field: 'start_time' },
        endTime: { type: DataTypes.TIME, allowNull: false, field: 'end_time' },
        breakDuration: {
            type: DataTypes.INTEGER,
            defaultValue: 60,
            field: 'break_duration',
            comment: 'Thời gian nghỉ giữa ca (phút)'
        },
        gracePeriod: {
            type: DataTypes.INTEGER,
            defaultValue: 15,
            field: 'grace_period',
            comment: 'Phút gia hạn'
        },
        daysOfWeek: {
            type: DataTypes.JSON,
            field: 'days_of_week',
            comment: 'Ví dụ: [1,2,3,4,5] cho Thứ 2 đến Thứ 6'
        },
        isFlexible: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'is_flexible',
            comment: '0: cố định, 1: linh hoạt'
        },
        minHours: {
            type: DataTypes.DECIMAL(4, 2),
            defaultValue: 8.0,
            field: 'min_hours',
            comment: 'Số giờ làm tối thiểu'
        },
        isOvernight: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'is_overnight',
            comment: '1 nếu ca qua đêm'
        }
    }, {
        tableName: 'shifts',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    });

    Shift.associate = (models) => {
        if (models.attendance_records) {
            Shift.hasMany(models.attendance_records, { foreignKey: 'shiftId', as: 'attendanceRecords' });
        }
    };

    return Shift;
};











