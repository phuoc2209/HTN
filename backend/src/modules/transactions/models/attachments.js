const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class attachments extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      attachments.belongsTo(models.users, { foreignKey: 'uploaded_by', as: 'uploader' });
      attachments.belongsTo(models.transactions, { foreignKey: 'transaction_id', as: 'transaction' });
      attachments.belongsTo(models.projects, { foreignKey: 'project_id', as: 'project' });
    }
  }
  attachments.init({
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true
    },
    filename: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'Original filename'
    },
    original_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      comment: 'Original filename from user'
    },
    file_path: {
      type: DataTypes.STRING(500),
      allowNull: false,
      comment: 'Path to stored file'
    },
    file_size: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'File size in bytes'
    },
    mime_type: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: 'MIME type of the file'
    },
    file_type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: 'Type of document: invoice, contract, receipt, etc.'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Description of the attachment'
    },
    transaction_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'transactions',
        key: 'id'
      },
      comment: 'Related transaction ID'
    },
    project_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'projects',
        key: 'id'
      },
      comment: 'Related project ID'
    },
    uploaded_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: 'User who uploaded the file'
    },
    is_public: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: 'Whether file is publicly accessible'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'attachments',
    tableName: 'attachments',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['transaction_id']
      },
      {
        fields: ['project_id']
      },
      {
        fields: ['uploaded_by']
      },
      {
        fields: ['file_type']
      }
    ]
  });
  return attachments;
};