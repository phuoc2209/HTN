module.exports = (sequelize, DataTypes) => {
    const Ticket = sequelize.define('tickets', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },

        // Basic Info
        ticketCode: {
            type: DataTypes.STRING(100),
            unique: true,
            field: 'ticket_code'
        },
        title: {
            type: DataTypes.STRING(500),
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT
        },

        // Classification
        classify: {
            type: DataTypes.ENUM('request_it', 'deployment', 'incident', 'maintenance'),
            defaultValue: 'request_it'
        },
        categoryId: {
            type: DataTypes.INTEGER,
            field: 'category_id'
        },
        priority: {
            type: DataTypes.ENUM('low', 'normal', 'high', 'urgent'),
            defaultValue: 'normal'
        },

        // Status
        status: {
            type: DataTypes.ENUM('new', 'assigned', 'in_progress', 'pending', 'completed', 'closed', 'cancelled'),
            defaultValue: 'new'
        },

        // Assignment & Confirmation
        ticketOwnerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: 'ticket_owner_id'
        },
        supporterId: {
            type: DataTypes.INTEGER,
            field: 'supporter_id'
        },
        assignedTo: {
            type: DataTypes.INTEGER,
            field: 'assigned_to'
        },
        assignedAt: {
            type: DataTypes.DATE,
            field: 'assigned_at'
        },
        assignedBy: {
            type: DataTypes.INTEGER,
            field: 'assigned_by'
        },

        // Confirmation workflow
        confirmationStatus: {
            type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
            defaultValue: 'pending',
            field: 'confirmation_status'
        },
        confirmedAt: {
            type: DataTypes.DATE,
            field: 'confirmed_at'
        },
        rejectionReason: {
            type: DataTypes.TEXT,
            field: 'rejection_reason'
        },

        // Dates
        createdDate: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            field: 'created_date'
        },
        expectedCompletionDate: {
            type: DataTypes.DATEONLY,
            field: 'expected_completion_date'
        },
        actualCompletionDate: {
            type: DataTypes.DATE,
            field: 'actual_completion_date'
        },
        startedAt: {
            type: DataTypes.DATE,
            field: 'started_at'
        },

        // Solution & Result
        solutionText: {
            type: DataTypes.TEXT,
            field: 'solution_text'
        },
        customerComment: {
            type: DataTypes.TEXT,
            field: 'customer_comment'
        },
        confirmerId: {
            type: DataTypes.INTEGER,
            field: 'confirmer_id'
        },

        // Additional
        inContract: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'in_contract'
        },
        tags: {
            type: DataTypes.JSON
        },
        estimatedHours: {
            type: DataTypes.DECIMAL(5, 2),
            field: 'estimated_hours'
        },
        actualHours: {
            type: DataTypes.DECIMAL(5, 2),
            field: 'actual_hours'
        },

        // Metadata
        createdBy: {
            type: DataTypes.INTEGER,
            field: 'created_by'
        },
        lastUpdatedBy: {
            type: DataTypes.INTEGER,
            field: 'last_updated_by'
        }
    }, {
        tableName: 'tickets',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        paranoid: true,
        deletedAt: 'deleted_at',
        indexes: [
            { unique: true, fields: ['ticket_code'] },
            { fields: ['status'] },
            { fields: ['priority'] },
            { fields: ['classify'] },
            { fields: ['ticket_owner_id'] },
            { fields: ['supporter_id'] },
            { fields: ['assigned_to'] },
            { fields: ['confirmation_status'] },
            { fields: ['created_date'] },
            { fields: ['expected_completion_date'] },
            { fields: ['actual_completion_date'] }
        ]
    });

    Ticket.associate = (models) => {
        // Owner
        if (models.users) {
            Ticket.belongsTo(models.users, {
                foreignKey: 'ticketOwnerId',
                as: 'owner'
            });
        }

        // Supporter
        if (models.users) {
            Ticket.belongsTo(models.users, {
                foreignKey: 'supporterId',
                as: 'supporter'
            });
        }

        // Assigned User
        if (models.users) {
            Ticket.belongsTo(models.users, {
                foreignKey: 'assignedTo',
                as: 'assignedUser'
            });
        }

        // Assigned By
        if (models.users) {
            Ticket.belongsTo(models.users, {
                foreignKey: 'assignedBy',
                as: 'assigner'
            });
        }

        // Confirmer
        if (models.users) {
            Ticket.belongsTo(models.users, {
                foreignKey: 'confirmerId',
                as: 'confirmer'
            });
        }

        // Last Updater
        if (models.users) {
            Ticket.belongsTo(models.users, {
                foreignKey: 'lastUpdatedBy',
                as: 'lastUpdater'
            });
        }

        // Created By
        if (models.users) {
            Ticket.belongsTo(models.users, {
                foreignKey: 'createdBy',
                as: 'creator'
            });
        }

        // Category
        if (models.ticket_categories) {
            Ticket.belongsTo(models.ticket_categories, {
                foreignKey: 'categoryId',
                as: 'category'
            });
        }

        // Logs
        if (models.ticket_logs) {
            Ticket.hasMany(models.ticket_logs, {
                foreignKey: 'ticketId',
                as: 'logs'
            });
        }

        // Attachments
        if (models.ticket_attachments) {
            Ticket.hasMany(models.ticket_attachments, {
                foreignKey: 'ticketId',
                as: 'attachments'
            });
        }
    };

    return Ticket;
};
