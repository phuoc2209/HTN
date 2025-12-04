module.exports = (sequelize, DataTypes) => {
    const TicketAttachment = sequelize.define('ticket_attachments', {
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
        fileName: {
            type: DataTypes.STRING(255),
            allowNull: false,
            field: 'file_name'
        },
        filePath: {
            type: DataTypes.STRING(500),
            allowNull: false,
            field: 'file_path'
        },
        fileSize: {
            type: DataTypes.BIGINT,
            field: 'file_size'
        },
        fileType: {
            type: DataTypes.STRING(100),
            field: 'file_type'
        },
        uploadedBy: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'uploaded_by'
        }
    }, {
        tableName: 'ticket_attachments',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false,
        indexes: [
            { fields: ['ticket_id'] },
            { fields: ['uploaded_by'] }
        ]
    });

    TicketAttachment.associate = (models) => {
        if (models.tickets) {
            TicketAttachment.belongsTo(models.tickets, {
                foreignKey: 'ticketId',
                as: 'ticket'
            });
        }
        if (models.users) {
            TicketAttachment.belongsTo(models.users, {
                foreignKey: 'uploadedBy',
                as: 'uploader'
            });
        }
    };

    return TicketAttachment;
};
