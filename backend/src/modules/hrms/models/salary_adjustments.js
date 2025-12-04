module.exports = (sequelize, DataTypes) => {
    const SalaryAdjustment = sequelize.define('salary_adjustments', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
        adjustmentType: {
            type: DataTypes.ENUM('raise', 'bonus', 'deduction', 'allowance', 'promotion', 'demotion', 'other'),
            allowNull: false,
            field: 'adjustment_type'
        },
        oldSalary: { type: DataTypes.DECIMAL(12, 2), allowNull: false, field: 'old_salary' },
        newSalary: { type: DataTypes.DECIMAL(12, 2), allowNull: false, field: 'new_salary' },
        adjustmentAmount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, field: 'adjustment_amount' },
        adjustmentPercentage: { type: DataTypes.DECIMAL(5, 2), field: 'adjustment_percentage' },
        effectiveDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'effective_date' },
        reason: { type: DataTypes.TEXT, allowNull: false },
        approvedBy: { type: DataTypes.INTEGER, field: 'approved_by' },
        approvedAt: { type: DataTypes.DATE, field: 'approved_at' },
        notes: { type: DataTypes.TEXT }
    }, {
        tableName: 'salary_adjustments',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id'] },
            { fields: ['effective_date'] },
            { fields: ['approved_by'] }
        ]
    });

    SalaryAdjustment.associate = (models) => {
        SalaryAdjustment.belongsTo(models.users, { foreignKey: 'userId', as: 'employee' });
        SalaryAdjustment.belongsTo(models.users, { foreignKey: 'approvedBy', as: 'approver' });
    };

    return SalaryAdjustment;
};

