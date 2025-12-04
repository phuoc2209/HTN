const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Ticket = sequelize.define('Ticket', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        ticket_number: {
            type: DataTypes.STRING(50),
            unique: true,
            allowNull: false,
            comment: 'Format: IT-YYYYMMDD-XXX'
        },
        title: {
            type: DataTypes.STRING(500),
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        category_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        priority: {
            type: DataTypes.ENUM('low', 'normal', 'high', 'urgent'),
            defaultValue: 'normal'
        },
        status: {
            type: DataTypes.ENUM('new', 'assigned', 'in_progress', 'resolved', 'closed', 'reopened'),
            defaultValue: 'new'
        },
        type: {
            type: DataTypes.ENUM('incident', 'request', 'problem', 'change'),
            defaultValue: 'incident'
        },
        requester_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        assigned_to: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        assigned_team_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        assigned_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        started_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        resolved_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        closed_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        due_date: {
            type: DataTypes.DATE,
            allowNull: true
        },
        sla_deadline: {
            type: DataTypes.DATE,
            allowNull: true
        },
        is_overdue: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        resolution_notes: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: 'Ghi chú & Hướng dẫn xử lý'
        },
        requester_feedback: {
            type: DataTypes.TEXT,
            allowNull: true,
            comment: 'Ghi chú/Ý kiến của người gửi yêu cầu'
        }
    }, {
        tableName: 'tickets',
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['ticket_number'] },
            { fields: ['status'] },
            { fields: ['priority'] },
            { fields: ['requester_id'] },
            { fields: ['assigned_to'] },
            { fields: ['created_at'] },
            { fields: ['sla_deadline', 'is_overdue'] }
        ]
    });

    Ticket.associate = (models) => {
        Ticket.belongsTo(models.TicketCategory, {
            foreignKey: 'category_id',
            as: 'category'
        });
        Ticket.belongsTo(models.User, {
            foreignKey: 'requester_id',
            as: 'requester'
        });
        Ticket.belongsTo(models.User, {
            foreignKey: 'assigned_to',
            as: 'assignedUser'
        });
        Ticket.belongsTo(models.ITTeam, {
            foreignKey: 'assigned_team_id',
            as: 'assignedTeam'
        });
        Ticket.hasMany(models.TicketActivity, {
            foreignKey: 'ticket_id',
            as: 'activities'
        });
        Ticket.hasMany(models.TicketAttachment, {
            foreignKey: 'ticket_id',
            as: 'attachments'
        });
        Ticket.hasMany(models.TicketNotification, {
            foreignKey: 'ticket_id',
            as: 'notifications'
        });
    };

    return Ticket;
};
