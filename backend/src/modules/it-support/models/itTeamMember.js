const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const ITTeamMember = sequelize.define('ITTeamMember', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        team_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        role: {
            type: DataTypes.ENUM('lead', 'member'),
            defaultValue: 'member'
        },
        joined_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'it_team_members',
        timestamps: false,
        underscored: true,
        indexes: [
            { fields: ['team_id'] },
            { fields: ['user_id'] },
            { unique: true, fields: ['team_id', 'user_id'] }
        ]
    });

    ITTeamMember.associate = (models) => {
        ITTeamMember.belongsTo(models.ITTeam, {
            foreignKey: 'team_id',
            as: 'team'
        });
        ITTeamMember.belongsTo(models.User, {
            foreignKey: 'user_id',
            as: 'user'
        });
    };

    return ITTeamMember;
};
