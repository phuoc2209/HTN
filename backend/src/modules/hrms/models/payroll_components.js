module.exports = (sequelize, DataTypes) => {
    const PayrollComponent = sequelize.define('payroll_components', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        code: {
            type: DataTypes.STRING(50),
            unique: true,
            allowNull: false,
            comment: 'Unique code: BASIC_SALARY, LUNCH_ALLOWANCE, etc.'
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            comment: 'Display name'
        },
        type: {
            type: DataTypes.ENUM('income', 'deduction'),
            allowNull: false,
            comment: 'Income or Deduction'
        },
        category: {
            type: DataTypes.STRING(50),
            comment: 'basic, allowance, bonus, insurance, tax, penalty'
        },
        calculationMethod: {
            type: DataTypes.ENUM('fixed', 'percentage', 'formula'),
            defaultValue: 'fixed',
            field: 'calculation_method'
        },
        defaultValue: {
            type: DataTypes.DECIMAL(15, 2),
            defaultValue: 0.00,
            field: 'default_value',
            comment: 'Default amount or percentage'
        },
        formula: {
            type: DataTypes.TEXT,
            comment: 'Calculation formula if method=formula'
        },
        isTaxable: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
            field: 'is_taxable',
            comment: 'Include in taxable income'
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
            field: 'is_active'
        },
        displayOrder: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
            field: 'display_order'
        },
        description: {
            type: DataTypes.TEXT
        }
    }, {
        tableName: 'payroll_components',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['type'] },
            { fields: ['category'] },
            { fields: ['is_active'] }
        ]
    });

    PayrollComponent.associate = (models) => {
        PayrollComponent.hasMany(models.employee_payroll_components, {
            foreignKey: 'componentId',
            as: 'employeeComponents'
        });
    };

    return PayrollComponent;
};
