const Sequelize = require('sequelize');
module.exports = function (sequelize, DataTypes) {
  return sequelize.define('transactions', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    account_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    transaction_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    value_date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    amount: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false
    },
    direction: {
      type: DataTypes.ENUM('income', 'expense'),
      allowNull: false
    },
    balance: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    ref_no: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    counterparty: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    counterpart_account: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    amount_withdrawn: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: true
    },
    amount_deposited: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: true
    },
    source_file_id: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('new', 'classified', 'assigned', 'reconciled', 'locked'),
      allowNull: true,
      defaultValue: "new"
    }
  }, {
    sequelize,
    tableName: 'transactions',
    timestamps: false,
    paranoid: false,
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
        name: "account_id",
        using: "BTREE",
        fields: [
          { name: "account_id" },
        ]
      },
      {
        name: "idx_value_date_status",
        using: "BTREE",
        fields: [
          { name: "value_date" },
          { name: "status" },
        ]
      },
      {
        name: "idx_transactions_status",
        using: "BTREE",
        fields: [
          { name: "status" },
        ]
      },
      {
        name: "idx_transactions_date_status",
        using: "BTREE",
        fields: [
          { name: "value_date" },
          { name: "status" },
        ]
      },
    ]
  });
};
