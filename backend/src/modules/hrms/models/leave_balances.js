module.exports = (sequelize, DataTypes) => {
    const LeaveBalance = sequelize.define('leave_balances', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'user_id'
        },
        leaveType: {
            type: DataTypes.STRING(50),
            allowNull: false,
            field: 'leave_type',
            comment: 'annual, sick, personal, unpaid'
        },
        year: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        totalDays: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 12.00,
            field: 'total_days',
            comment: 'Total allocated days for the year'
        },
        usedDays: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0.00,
            field: 'used_days',
            comment: 'Days used/approved'
        },
        pendingDays: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 0.00,
            field: 'pending_days',
            comment: 'Days in pending requests'
        },
        remainingDays: {
            type: DataTypes.VIRTUAL,
            get() {
                return (this.totalDays || 0) - (this.usedDays || 0) - (this.pendingDays || 0);
            }
        },
        carryForwardDays: {
            type: DataTypes.DECIMAL(5, 2),
            defaultValue: 0.00,
            field: 'carry_forward_days',
            comment: 'Days carried from previous year'
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: 'leave_balances',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            {
                unique: true,
                fields: ['user_id', 'leave_type', 'year'],
                name: 'unique_user_type_year'
            },
            { fields: ['user_id'] },
            { fields: ['year'] },
            { fields: ['leave_type'] }
        ]
    });

    LeaveBalance.associate = (models) => {
        LeaveBalance.belongsTo(models.users, {
            foreignKey: 'userId',
            as: 'user'
        });
    };

    return LeaveBalance;
};
