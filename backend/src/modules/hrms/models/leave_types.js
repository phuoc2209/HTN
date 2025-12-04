module.exports = (sequelize, DataTypes) => {
    const LeaveType = sequelize.define('leave_types', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        type: { type: DataTypes.STRING(50), allowNull: false, unique: true },
        name: { type: DataTypes.STRING(100), allowNull: false },
        maxDays: { type: DataTypes.INTEGER, field: 'max_days', defaultValue: 0 },
        requiresApproval: { type: DataTypes.BOOLEAN, field: 'requires_approval', defaultValue: true },
        isPaid: { type: DataTypes.BOOLEAN, field: 'is_paid', defaultValue: true },
        accrualEnabled: { type: DataTypes.BOOLEAN, field: 'accrual_enabled', defaultValue: true, comment: 'Tự động cộng phép hàng năm' }
    }, {
        tableName: 'leave_types',
        timestamps: false,
        indexes: [{ fields: ['type'], unique: true }]
    });

    LeaveType.associate = (models) => {
        LeaveType.hasMany(models.leave_requests, { foreignKey: 'type', as: 'leaveRequests' });
    };

    return LeaveType;
};











