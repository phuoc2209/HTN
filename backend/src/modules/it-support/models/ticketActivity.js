const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TicketActivity = sequelize.define('TicketActivity', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        ticket_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        action_type: {
            type: DataTypes.ENUM('created', 'assigned', 'status_changed', 'priority_changed', 'commented', 'resolved', 'closed', 'reopened', 'file_attached'),
            allowNull: false
        },
        old_value: {
            type: DataTypes.STRING(500),
            allowNull: true
        },
        new_value: {
            type: DataTypes.STRING(500),
            allowNull: true
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: 'ticket_activities',
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: false,
        indexes: [
            { fields: ['ticket_id'] },
            { fields: ['created_at'] },
            { fields: ['action_type'] }
        ]
    });

    TicketActivity.associate = (models) => {
        TicketActivity.belongsTo(models.Ticket, {
            foreignKey: 'ticket_id',
            as: 'ticket'
        });
        TicketActivity.belongsTo(models.User, {
            foreignKey: 'user_id',
            as: 'user'
        });
    };

    return TicketActivity;
};
