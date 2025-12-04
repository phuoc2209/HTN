module.exports = (sequelize, DataTypes) => {
    const EmployeePayrollComponent = sequelize.define('employee_payroll_components', {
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
        componentId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'component_id'
        },
        value: {
            type: DataTypes.DECIMAL(15, 2),
            allowNull: false,
            comment: 'Amount for this employee'
        },
        effectiveFrom: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            field: 'effective_from'
        },
        effectiveTo: {
            type: DataTypes.DATEONLY,
            field: 'effective_to'
        },
        notes: {
            type: DataTypes.TEXT
        }
    }, {
        tableName: 'employee_payroll_components',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id', 'component_id'] },
            { fields: ['effective_from', 'effective_to'] }
        ]
    });

    EmployeePayrollComponent.associate = (models) => {
        EmployeePayrollComponent.belongsTo(models.users, {
            foreignKey: 'userId',
            as: 'user'
        });
        EmployeePayrollComponent.belongsTo(models.payroll_components, {
            foreignKey: 'componentId',
            as: 'component'
        });
    };

    return EmployeePayrollComponent;
};
