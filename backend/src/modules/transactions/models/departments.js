module.exports = (sequelize, DataTypes) => {
    const Department = sequelize.define('departments', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        manager_user_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        },
        created_at: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW
        },
        updated_at: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW
        },
        deleted_at: {
            type: DataTypes.DATE,
            allowNull: true
        }
    }, {
        tableName: 'departments',
        timestamps: true,
        paranoid: true,
        updatedAt: 'updated_at',
        createdAt: 'created_at',
        deletedAt: 'deleted_at',
        indexes: [
            {
                fields: ['manager_user_id']
            }
        ]
    });

    Department.associate = (models) => {
        Department.belongsTo(models.users, {
            foreignKey: 'manager_user_id',
            as: 'manager'
        });

        Department.hasMany(models.users, {
            foreignKey: 'department_id',
            as: 'employees'
        });
    };

    return Department;
};
