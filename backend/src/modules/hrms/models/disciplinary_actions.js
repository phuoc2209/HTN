module.exports = (sequelize, DataTypes) => {
    const DisciplinaryAction = sequelize.define('disciplinary_actions', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
        actionType: {
            type: DataTypes.ENUM('verbal_warning', 'written_warning', 'suspension', 'termination', 'other'),
            allowNull: false,
            field: 'action_type'
        },
        violationType: { type: DataTypes.STRING(255), allowNull: false, field: 'violation_type' },
        description: { type: DataTypes.TEXT, allowNull: false },
        reason: { type: DataTypes.TEXT },
        actionDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'action_date' },
        severity: {
            type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
            defaultValue: 'medium'
        },
        consequences: { type: DataTypes.TEXT },
        issuedBy: { type: DataTypes.INTEGER, allowNull: false, field: 'issued_by' },
        acknowledgedByEmployee: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'acknowledged_by_employee' },
        acknowledgedAt: { type: DataTypes.DATE, field: 'acknowledged_at' },
        appealNotes: { type: DataTypes.TEXT, field: 'appeal_notes' },
        attachmentUrl: { type: DataTypes.STRING(500), field: 'attachment_url' },
        // Payroll integration fields
        impactOnSalary: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'impact_on_salary' },
        penaltyAmount: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0, field: 'penalty_amount' },
        appliedToPayroll: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'applied_to_payroll' },
        payrollRecordId: { type: DataTypes.INTEGER, field: 'payroll_record_id' }
    }, {
        tableName: 'disciplinary_actions',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id'] },
            { fields: ['action_date'] },
            { fields: ['issued_by'] }
        ]
    });

    DisciplinaryAction.associate = (models) => {
        DisciplinaryAction.belongsTo(models.users, { foreignKey: 'userId', as: 'employee' });
        DisciplinaryAction.belongsTo(models.users, { foreignKey: 'issuedBy', as: 'issuer' });
        if (models.payroll_records) {
            DisciplinaryAction.belongsTo(models.payroll_records, { foreignKey: 'payrollRecordId', as: 'payrollRecord' });
        }
    };

    return DisciplinaryAction;
};









