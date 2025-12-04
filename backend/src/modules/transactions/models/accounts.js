const Sequelize = require('sequelize');
module.exports = function (sequelize, DataTypes) {
  return sequelize.define('accounts', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    bank_name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    account_no: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: "account_no"
    },
    currency: {
      type: DataTypes.ENUM('VND', 'USD'),
      allowNull: true,
      defaultValue: "VND"
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: 1
    }
  }, {
    sequelize,
    tableName: 'accounts',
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
        name: "account_no",
        unique: true,
        using: "BTREE",
        fields: [
          { name: "account_no" },
        ]
      },
    ]
  });
};
