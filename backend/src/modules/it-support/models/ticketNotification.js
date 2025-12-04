const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TicketNotification = sequelize.define('TicketNotification', {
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
        type: {
            type: DataTypes.ENUM('new_ticket', 'assigned', 'status_updated', 'resolved', 'sla_warning', 'overdue', 'comment_added'),
            allowNull: false
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        is_read: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        sent_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'ticket_notifications',
        timestamps: false,
        underscored: true,
        indexes: [
            { fields: ['user_id', 'is_read'] },
            { fields: ['ticket_id'] }
        ]
    });

    TicketNotification.associate = (models) => {
        TicketNotification.belongsTo(models.Ticket, {
            foreignKey: 'ticket_id',
            as: 'ticket'
        });
        TicketNotification.belongsTo(models.User, {
            foreignKey: 'user_id',
            as: 'user'
        });
    };

    return TicketNotification;
};
