const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('projects', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: "code"
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    eu_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    pm_user_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    start_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    end_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('open','closed'),
      allowNull: true,
      defaultValue: "open"
    },
    budget_amount: {
      type: DataTypes.DECIMAL(18,2),
      allowNull: true,
      defaultValue: 0.00
    }
  }, {
    sequelize,
    tableName: 'projects',
    timestamps: false,
    paranoid: true,
    indexes: [
      {
        name: "PRIMARY",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "id" },
        ]
      },
      {
        name: "code",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "code" },
        ]
      },
      {
        name: "eu_id",
        using: "BTREE",
        fields: [
          { name: "eu_id" },
        ]
      },
      {
        name: "pm_user_id",
        using: "BTREE",
        fields: [
          { name: "pm_user_id" },
        ]
      },
      {
        name: "idx_projects_status",
        using: "BTREE",
        fields: [
          { name: "status" },
        ]
      },
    ]
  });
};
