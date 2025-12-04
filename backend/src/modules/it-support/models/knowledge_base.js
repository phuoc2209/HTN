const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const KnowledgeBase = sequelize.define('knowledge_base', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        title: {
            type: DataTypes.STRING(500),
            allowNull: false
        },
        content: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        solution_steps: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        category: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        tags: {
            type: DataTypes.JSON,
            allowNull: true
        },
        author_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM('draft', 'published', 'archived'),
            defaultValue: 'draft'
        },
        view_count: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        published_at: {
            type: DataTypes.DATE,
            allowNull: true
        },
        last_updated_by: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        related_ticket_ids: {
            type: DataTypes.JSON,
            allowNull: true
        }
    }, {
        tableName: 'knowledge_base',
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['category'] },
            { fields: ['status'] },
            { fields: ['author_id'] },
            { fields: ['view_count'] }
        ]
    });

    KnowledgeBase.associate = (models) => {
        // Associate with User model
        const UserModel = models.User || models.users;
        if (UserModel) {
            KnowledgeBase.belongsTo(UserModel, {
                foreignKey: 'author_id',
                as: 'author'
            });
        }
    };

    return KnowledgeBase;
};
