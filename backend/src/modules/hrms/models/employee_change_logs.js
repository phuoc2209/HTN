module.exports = (sequelize, DataTypes) => {
    const EmployeeChangeLog = sequelize.define('employee_change_logs', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        user_id: { type: DataTypes.INTEGER, allowNull: false },
        changed_by: { type: DataTypes.INTEGER, allowNull: true },
        change_type: {
            type: DataTypes.ENUM('create', 'update', 'status', 'contract', 'document'),
            allowNull: false,
            defaultValue: 'update'
        },
        previous_data: { type: DataTypes.JSON, allowNull: true },
        new_data: { type: DataTypes.JSON, allowNull: true },
        description: { type: DataTypes.TEXT, allowNull: true },
        note: { type: DataTypes.TEXT, allowNull: true }
    }, {
        tableName: 'employee_change_logs',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false,
        indexes: [
            { fields: ['user_id'] },
            { fields: ['change_type'] }
        ]
    });

    EmployeeChangeLog.associate = (models) => {
        if (models.users) {
            EmployeeChangeLog.belongsTo(models.users, { foreignKey: 'user_id', as: 'employee' });
            EmployeeChangeLog.belongsTo(models.users, { foreignKey: 'changed_by', as: 'actor' });
        }
    };

    return EmployeeChangeLog;
};


