module.exports = (sequelize, DataTypes) => {
    const HrPermission = sequelize.define('hr_permissions', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        user_id: { type: DataTypes.INTEGER, allowNull: false },
        resource: { type: DataTypes.STRING(100), allowNull: false },
        can_view: { type: DataTypes.BOOLEAN, defaultValue: true },
        can_edit: { type: DataTypes.BOOLEAN, defaultValue: false },
        can_approve: { type: DataTypes.BOOLEAN, defaultValue: false },
        created_by: { type: DataTypes.INTEGER, allowNull: true }
    }, {
        tableName: 'hr_permissions',
        timestamps: true,
        underscored: true,
        indexes: [
            { unique: true, fields: ['user_id', 'resource'] }
        ]
    });

    HrPermission.associate = (models) => {
        if (models.users) {
            HrPermission.belongsTo(models.users, { foreignKey: 'user_id', as: 'user' });
            HrPermission.belongsTo(models.users, { foreignKey: 'created_by', as: 'creator' });
        }
    };

    return HrPermission;
};


