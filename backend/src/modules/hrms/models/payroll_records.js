module.exports = (sequelize, DataTypes) => {
    const PayrollRecord = sequelize.define('payroll_records', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
        month: { type: DataTypes.INTEGER, allowNull: false },
        year: { type: DataTypes.INTEGER, allowNull: false },
        baseSalary: { type: DataTypes.DECIMAL(12, 2), field: 'base_salary', defaultValue: 0 },
        overtimeAmount: { type: DataTypes.DECIMAL(12, 2), field: 'overtime_amount', defaultValue: 0 },
        allowances: { type: DataTypes.JSON, defaultValue: null },
        deductions: { type: DataTypes.JSON, defaultValue: null },
        taxAmount: { type: DataTypes.DECIMAL(12, 2), field: 'tax_amount', defaultValue: 0 },
        insuranceAmount: { type: DataTypes.DECIMAL(12, 2), field: 'insurance_amount', defaultValue: 0 },
        totalPay: { type: DataTypes.DECIMAL(12, 2), field: 'total_pay', defaultValue: 0 },
        incomeBreakdown: { type: DataTypes.JSON, field: 'income_breakdown', defaultValue: null },
        deductionBreakdown: { type: DataTypes.JSON, field: 'deduction_breakdown', defaultValue: null },
        status: { type: DataTypes.ENUM('draft', 'calculated', 'locked', 'approved', 'paid'), defaultValue: 'draft' },
        paymentDate: { type: DataTypes.DATE, field: 'payment_date' },
        bankAccount: { type: DataTypes.STRING(50), field: 'bank_account' },
        notes: { type: DataTypes.TEXT }
    }, {
        tableName: 'payroll_records',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id', 'month', 'year'], unique: true },
            { fields: ['month', 'year'] },
            { fields: ['status'] }
        ]
    });

    PayrollRecord.associate = (models) => {
        if (models.users) {
            PayrollRecord.belongsTo(models.users, { foreignKey: 'userId', as: 'user' });
        }
    };

    return PayrollRecord;
};











