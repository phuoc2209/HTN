module.exports = (sequelize, DataTypes) => {
    const SocialInsuranceRecord = sequelize.define('social_insurance_records', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        user_id: { type: DataTypes.INTEGER, allowNull: false },
        insurance_number: { type: DataTypes.STRING(100), allowNull: false },
        contribution_rate: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0 },
        salary_base: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
        status: {
            type: DataTypes.ENUM('draft', 'active', 'adjusting', 'closed'),
            allowNull: false,
            defaultValue: 'draft'
        },
        effective_date: { type: DataTypes.DATEONLY, allowNull: false },
        expiry_date: { type: DataTypes.DATEONLY, allowNull: true },
        submitted_at: { type: DataTypes.DATE, allowNull: true },
        notes: { type: DataTypes.TEXT, allowNull: true },
        created_by: { type: DataTypes.INTEGER, allowNull: true }
    }, {
        tableName: 'social_insurance_records',
        timestamps: true,
        underscored: true,
        indexes: [
            { fields: ['user_id'] },
            { fields: ['insurance_number'], unique: true }
        ]
    });

    SocialInsuranceRecord.associate = (models) => {
        if (models.users) {
            SocialInsuranceRecord.belongsTo(models.users, { foreignKey: 'user_id', as: 'employee' });
            SocialInsuranceRecord.belongsTo(models.users, { foreignKey: 'created_by', as: 'creator' });
        }
    };

    return SocialInsuranceRecord;
};


