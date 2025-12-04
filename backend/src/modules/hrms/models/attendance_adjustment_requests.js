module.exports = (sequelize, DataTypes) => {
    const AttendanceAdjustmentRequest = sequelize.define('attendance_adjustment_requests', {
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
        date: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        requestType: {
            type: DataTypes.ENUM('checkin', 'checkout', 'both', 'full_day'),
            defaultValue: 'both',
            field: 'request_type'
        },
        originalCheckin: {
            type: DataTypes.TIME,
            field: 'original_checkin'
        },
        originalCheckout: {
            type: DataTypes.TIME,
            field: 'original_checkout'
        },
        requestedCheckin: {
            type: DataTypes.TIME,
            field: 'requested_checkin'
        },
        requestedCheckout: {
            type: DataTypes.TIME,
            field: 'requested_checkout'
        },
        reason: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        attachmentUrl: {
            type: DataTypes.STRING(500),
            field: 'attachment_url'
        },
        status: {
            type: DataTypes.ENUM('pending', 'approved', 'rejected'),
            defaultValue: 'pending'
        },
        approvedBy: {
            type: DataTypes.INTEGER,
            field: 'approved_by'
        },
        approvedAt: {
            type: DataTypes.DATE,
            field: 'approved_at'
        },
        rejectedBy: {
            type: DataTypes.INTEGER,
            field: 'rejected_by'
        },
        rejectedAt: {
            type: DataTypes.DATE,
            field: 'rejected_at'
        },
        rejectionReason: {
            type: DataTypes.TEXT,
            field: 'rejection_reason'
        }
    }, {
        tableName: 'attendance_adjustment_requests',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id', 'date'] },
            { fields: ['status'] },
            { fields: ['created_at'] }
        ]
    });

    AttendanceAdjustmentRequest.associate = (models) => {
        AttendanceAdjustmentRequest.belongsTo(models.users, {
            foreignKey: 'userId',
            as: 'user'
        });
        AttendanceAdjustmentRequest.belongsTo(models.users, {
            foreignKey: 'approvedBy',
            as: 'approver'
        });
        AttendanceAdjustmentRequest.belongsTo(models.users, {
            foreignKey: 'rejectedBy',
            as: 'rejecter'
        });
    };

    return AttendanceAdjustmentRequest;
};
