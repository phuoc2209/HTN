const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class audit_logs extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      audit_logs.belongsTo(models.users, { foreignKey: 'user_id', as: 'user' });
    }
  }
  audit_logs.init({
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    action: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: 'CREATE, UPDATE, DELETE, ASSIGN, SPLIT, etc.'
    },
    object_type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: 'transactions, projects, users, etc.'
    },
    object_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'ID of the affected object'
    },
    before_json: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON data before change'
    },
    after_json: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON data after change'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'audit_logs',
    tableName: 'audit_logs',
    timestamps: false,
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['object_type', 'object_id']
      },
      {
        fields: ['action']
      },
      {
        fields: ['created_at']
      }
    ]
  });
  return audit_logs;
};