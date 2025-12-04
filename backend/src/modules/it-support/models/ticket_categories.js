module.exports = (sequelize, DataTypes) => {
    const TicketCategory = sequelize.define('ticket_categories', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        categoryCode: {
            type: DataTypes.STRING(50),
            unique: true,
            field: 'category_code'
        },
        categoryName: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'category_name'
        },
        categoryNameEn: {
            type: DataTypes.STRING(255),
            field: 'category_name_en'
        },
        description: {
            type: DataTypes.TEXT
        },
        isActive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
            field: 'is_active'
        }
    }, {
        tableName: 'ticket_categories',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        paranoid: true,
        deletedAt: 'deleted_at',
        indexes: [
            { fields: ['category_code'] },
            { fields: ['is_active'] }
        ]
    });

    TicketCategory.associate = (models) => {
        if (models.tickets) {
            TicketCategory.hasMany(models.tickets, {
                foreignKey: 'categoryId',
                as: 'tickets'
            });
        }
    };

    return TicketCategory;
};
