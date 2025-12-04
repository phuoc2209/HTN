const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TicketCategory = sequelize.define('TicketCategory', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name: {
            type: DataTypes.STRING(200),
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        parent_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        sla_hours: {
            type: DataTypes.INTEGER,
            defaultValue: 24,
            comment: 'SLA in hours'
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        }
    }, {
        tableName: 'ticket_categories',
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['parent_id'] },
            { fields: ['is_active'] }
        ]
    });

    TicketCategory.associate = (models) => {
        TicketCategory.belongsTo(TicketCategory, {
            foreignKey: 'parent_id',
            as: 'parent'
        });
        TicketCategory.hasMany(TicketCategory, {
            foreignKey: 'parent_id',
            as: 'children'
        });
        TicketCategory.hasMany(models.Ticket, {
            foreignKey: 'category_id',
            as: 'tickets'
        });
    };

    return TicketCategory;
};
