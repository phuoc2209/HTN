const Sequelize = require('sequelize');
module.exports = function (sequelize, DataTypes) {
  return sequelize.define('rules', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    priority: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    pattern_to_match: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    field_to_match: {
      type: DataTypes.ENUM('description','counterparty','amount','ref_no'),
      allowNull: false
    },
    match_type: {
      type: DataTypes.ENUM('keyword','regex'),
      allowNull: true,
      defaultValue: "keyword"
    },
    assign_project_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    assign_category_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 1
    }
  }, {
    sequelize,
    tableName: 'rules',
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
        name: "assign_project_id",
        using: "BTREE",
        fields: [
          { name: "assign_project_id" },
        ]
      },
      {
        name: "assign_category_id",
        using: "BTREE",
        fields: [
          { name: "assign_category_id" },
        ]
      },
    ]
  });
};
