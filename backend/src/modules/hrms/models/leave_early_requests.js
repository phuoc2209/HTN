module.exports = (sequelize, DataTypes) => {
    const LeaveEarlyRequest = sequelize.define('leave_early_requests', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        request_date: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        request_type: {
            type: DataTypes.ENUM('late_arrival', 'early_departure'),
            allowNull: false
        },
        planned_time: {
            type: DataTypes.TIME,
            allowNull: false
        },
        actual_time: {
            type: DataTypes.TIME,
            allowNull: true
        },
        reason: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('pending', 'approved', 'rejected'),
            defaultValue: 'pending'
        },
        approved_by: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        approved_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        rejection_reason: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: 'leave_early_requests',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id'] },
            { fields: ['status'] },
            { fields: ['request_date'] }
        ]
    });

    LeaveEarlyRequest.associate = (models) => {
        if (models.users) {
            LeaveEarlyRequest.belongsTo(models.users, {
                foreignKey: 'user_id',
                as: 'employee'
            });
            LeaveEarlyRequest.belongsTo(models.users, {
                foreignKey: 'approved_by',
                as: 'approver'
            });
        }
    };

    return LeaveEarlyRequest;
};
