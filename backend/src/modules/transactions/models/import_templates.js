const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class import_templates extends Model {
        /**
         * Helper method for defining associations.
         * This method is not a part of Sequelize lifecycle.
         * The `models/index` file will call this method automatically.
         */
        static associate(models) {
            // define association here
            import_templates.belongsTo(models.users, { foreignKey: 'created_by', as: 'creator' });
        }
    }
    import_templates.init({
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            comment: 'Template name (e.g., ACB-HTN-Standard)'
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: 'Template description'
        },
        bank_name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            comment: 'Bank name (e.g., ACB)'
        },
        file_type: {
            type: DataTypes.ENUM('excel', 'csv'),
            allowNull: false,
            defaultValue: 'excel',
            comment: 'Supported file type'
        },
        column_mapping: {
            type: DataTypes.JSON,
            allowNull: false,
            comment: 'JSON mapping of columns to internal fields'
        },
        header_row: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1,
            comment: 'Row number containing headers (1-based)'
        },
        data_start_row: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 2,
            comment: 'Row number where data starts (1-based)'
        },
        date_format: {
            type: DataTypes.STRING(50),
            allowNull: true,
            defaultValue: 'DD/MM/YYYY',
            comment: 'Expected date format'
        },
        amount_separator: {
            type: DataTypes.STRING(10),
            allowNull: true,
            defaultValue: '.',
            comment: 'Thousands separator for amounts'
        },
        decimal_separator: {
            type: DataTypes.STRING(10),
            allowNull: true,
            defaultValue: ',',
            comment: 'Decimal separator for amounts'
        },
        is_default: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
            comment: 'Whether this is the default template for the bank'
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
            comment: 'Whether template is active'
        },
        created_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            },
            comment: 'User who created the template'
        },
        created_at: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        updated_at: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        }
    }, {
        sequelize,
        modelName: 'import_templates',
        tableName: 'import_templates',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            {
                fields: ['bank_name']
            },
            {
                fields: ['is_default']
            },
            {
                fields: ['created_by']
            }
        ]
    });
    return import_templates;
};









