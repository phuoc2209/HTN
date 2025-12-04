const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const TicketAttachment = sequelize.define('TicketAttachment', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        ticket_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        file_name: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        file_path: {
            type: DataTypes.STRING(500),
            allowNull: false
        },
        file_size: {
            type: DataTypes.INTEGER,
            allowNull: true,
            comment: 'Size in bytes'
        },
        mime_type: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        uploaded_by: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        tableName: 'ticket_attachments',
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: false,
        indexes: [
            { fields: ['ticket_id'] }
        ]
    });

    TicketAttachment.associate = (models) => {
        TicketAttachment.belongsTo(models.Ticket, {
            foreignKey: 'ticket_id',
            as: 'ticket'
        });
        TicketAttachment.belongsTo(models.User, {
            foreignKey: 'uploaded_by',
            as: 'uploader'
        });
    };

    return TicketAttachment;
};
