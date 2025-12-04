const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const ITTeam = sequelize.define('ITTeam', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        team_name: {
            type: DataTypes.STRING(200),
            allowNull: false
        },
        team_lead_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        }
    }, {
        tableName: 'it_teams',
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['is_active'] }
        ]
    });

    ITTeam.associate = (models) => {
        ITTeam.belongsTo(models.User, {
            foreignKey: 'team_lead_id',
            as: 'teamLead'
        });
        ITTeam.hasMany(models.ITTeamMember, {
            foreignKey: 'team_id',
            as: 'members'
        });
        ITTeam.hasMany(models.Ticket, {
            foreignKey: 'assigned_team_id',
            as: 'tickets'
        });
    };

    return ITTeam;
};
