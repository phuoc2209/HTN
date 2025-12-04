module.exports = (sequelize, DataTypes) => {
    const ComplianceViolation = sequelize.define('compliance_violations', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
        type: {
            type: DataTypes.ENUM(
                'DAILY_OVERTIME',
                'MONTHLY_OVERTIME',
                'ANNUAL_OVERTIME',
                'ABSENT_WITHOUT_LEAVE',
                'MINIMUM_REST',
                'MAX_CONSECUTIVE_DAYS'
            ),
            allowNull: false
        },
        severity: { type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'), allowNull: false },
        message: { type: DataTypes.TEXT, allowNull: false },
        details: { type: DataTypes.JSON },
        date: { type: DataTypes.DATEONLY, allowNull: false },
        month: { type: DataTypes.INTEGER },
        year: { type: DataTypes.INTEGER },
        isResolved: { type: DataTypes.BOOLEAN, field: 'is_resolved', defaultValue: false },
        resolvedAt: { type: DataTypes.DATE, field: 'resolved_at' },
        resolvedBy: { type: DataTypes.INTEGER, field: 'resolved_by' },
        resolutionNotes: { type: DataTypes.TEXT, field: 'resolution_notes' }
    }, {
        tableName: 'compliance_violations',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id'] },
            { fields: ['type'] },
            { fields: ['severity'] },
            { fields: ['date'] },
            { fields: ['month', 'year'] },
            { fields: ['is_resolved'] },
            { fields: ['resolved_by'] },
            { fields: ['user_id', 'type'] }
        ]
    });

    ComplianceViolation.associate = (models) => {
        if (models.users) {
            ComplianceViolation.belongsTo(models.users, { foreignKey: 'userId', as: 'user' });
            ComplianceViolation.belongsTo(models.users, { foreignKey: 'resolvedBy', as: 'resolver' });
        }
    };

    return ComplianceViolation;
};

















