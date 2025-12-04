module.exports = (sequelize, DataTypes) => {
    const LeaveRequest = sequelize.define('leave_requests', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
        type: { type: DataTypes.STRING(50), allowNull: false },
        startDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'start_date' },
        endDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'end_date' },
        reason: { type: DataTypes.TEXT, allowNull: false },
        status: { type: DataTypes.ENUM('pending', 'approved', 'rejected'), defaultValue: 'pending' },
        rejectionReason: { type: DataTypes.TEXT, field: 'rejection_reason' },
        approverId: { type: DataTypes.INTEGER, field: 'approver_id' },
        approvedAt: { type: DataTypes.DATE, field: 'approved_at' },
        attachmentUrl: { type: DataTypes.STRING(500), field: 'attachment_url' },
        daysRequested: { type: DataTypes.DECIMAL(4, 2), field: 'days_requested' },
        createdAt: { type: DataTypes.DATE, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, field: 'updated_at' }
    }, {
        tableName: 'leave_requests',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id'] },
            { fields: ['status'] },
            { fields: ['start_date'] },
            { fields: ['end_date'] }
        ]
    });

    LeaveRequest.associate = (models) => {
        if (models.users) {
            LeaveRequest.belongsTo(models.users, { foreignKey: 'userId', as: 'user' });
            LeaveRequest.belongsTo(models.users, { foreignKey: 'approverId', as: 'approver' });
        }
        if (models.leave_types) {
            LeaveRequest.belongsTo(models.leave_types, { foreignKey: 'type', targetKey: 'type', as: 'leaveType' });
        }
    };

    return LeaveRequest;
};















