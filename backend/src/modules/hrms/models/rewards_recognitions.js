module.exports = (sequelize, DataTypes) => {
    const RewardsRecognition = sequelize.define('rewards_recognitions', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
        rewardType: {
            type: DataTypes.ENUM('employee_of_month', 'performance_bonus', 'achievement_award', 'certificate', 'other'),
            allowNull: false,
            field: 'reward_type'
        },
        title: { type: DataTypes.STRING(255), allowNull: false },
        description: { type: DataTypes.TEXT },
        awardDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'award_date' },
        monetaryValue: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0, field: 'monetary_value' },
        awardedBy: { type: DataTypes.INTEGER, allowNull: false, field: 'awarded_by' },
        certificateUrl: { type: DataTypes.STRING(500), field: 'certificate_url' },
        publicAnnouncement: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'public_announcement' },
        // Payroll integration fields
        appliedToPayroll: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'applied_to_payroll' },
        payrollRecordId: { type: DataTypes.INTEGER, field: 'payroll_record_id' }
    }, {
        tableName: 'rewards_recognitions',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id'] },
            { fields: ['award_date'] },
            { fields: ['awarded_by'] }
        ]
    });

    RewardsRecognition.associate = (models) => {
        RewardsRecognition.belongsTo(models.users, { foreignKey: 'userId', as: 'employee' });
        RewardsRecognition.belongsTo(models.users, { foreignKey: 'awardedBy', as: 'awarder' });
        if (models.payroll_records) {
            RewardsRecognition.belongsTo(models.payroll_records, { foreignKey: 'payrollRecordId', as: 'payrollRecord' });
        }
    };

    return RewardsRecognition;
};
