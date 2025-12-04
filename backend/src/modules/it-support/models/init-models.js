const { DataTypes } = require('sequelize');

const initModels = (sequelize, sharedModels = {}) => {
    // Load IT Support models
    const Ticket = require('./ticket')(sequelize);
    const TicketCategory = require('./ticketCategory')(sequelize);
    const TicketActivity = require('./ticketActivity')(sequelize);
    const TicketAttachment = require('./ticketAttachment')(sequelize);
    const ITTeam = require('./itTeam')(sequelize);
    const ITTeamMember = require('./itTeamMember')(sequelize);
    const Device = require('./device')(sequelize);
    const TicketNotification = require('./ticketNotification')(sequelize);
    const KnowledgeBase = require('./knowledge_base')(sequelize);

    // Combine all models
    const allModels = {
        // PascalCase
        Ticket,
        TicketCategory,
        TicketActivity,
        TicketAttachment,
        ITTeam,
        ITTeamMember,
        Device,
        TicketNotification,
        KnowledgeBase,

        // snake_case (for backward compatibility)
        tickets: Ticket,
        ticket_categories: TicketCategory,
        ticket_activities: TicketActivity,
        ticket_attachments: TicketAttachment,
        it_teams: ITTeam,
        it_team_members: ITTeamMember,
        devices: Device,
        ticket_notifications: TicketNotification,
        knowledge_base: KnowledgeBase
    };

    // Prepare association targets (include shared models like User)
    const associationTargets = {
        ...allModels,
        ...sharedModels,
        User: sharedModels.User || sharedModels.users,
        users: sharedModels.users || sharedModels.User
    };

    // Call associate methods
    const associatedModels = new Set();
    Object.values(allModels).forEach(model => {
        if (model && model.associate && typeof model.associate === 'function' && !associatedModels.has(model)) {
            associatedModels.add(model);
            model.associate(associationTargets);
        }
    });

    // Add sequelize instance for use in controllers
    allModels.sequelize = sequelize;

    return allModels;
};

module.exports = initModels;

