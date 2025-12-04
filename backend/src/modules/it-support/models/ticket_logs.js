module.exports = (sequelize, DataTypes) => {
    const TicketLog = sequelize.define('ticket_logs', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        ticketId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'ticket_id'
        },
        userId: {
            type: DataTypes.INTEGER,
            field: 'user_id'
        },
        action: {
            type: DataTypes.ENUM(
                'CREATE', 'ASSIGN', 'REASSIGN', 'ACCEPT', 'REJECT',
                'START', 'PROGRESS_UPDATE', 'COMPLETE', 'CANCEL',
                'COMMENT', 'STATUS_CHANGE', 'UPDATE'
            ),
            allowNull: false
        },
        message: {
            type: DataTypes.TEXT
        },
        oldValue: {
            type: DataTypes.JSON,
            field: 'old_value'
        },
        newValue: {
            type: DataTypes.JSON,
            field: 'new_value'
        },
        attachment: {
            type: DataTypes.STRING(500)
        },
        timestamp: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'ticket_logs',
        timestamps: false,
        indexes: [
            { fields: ['ticket_id'] },
            { fields: ['user_id'] },
            { fields: ['action'] },
            { fields: ['timestamp'] }
        ]
    });

    TicketLog.associate = (models) => {
        if (models.tickets) {
            TicketLog.belongsTo(models.tickets, {
                foreignKey: 'ticketId',
                as: 'ticket'
            });
        }
        if (models.users) {
            TicketLog.belongsTo(models.users, {
                foreignKey: 'userId',
                as: 'user'
            });
        }
    };

    return TicketLog;
};
