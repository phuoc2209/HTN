module.exports = (sequelize, DataTypes) => {
    const UserDocument = sequelize.define('user_documents', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
        documentType: {
            type: DataTypes.ENUM('contract', 'id_card', 'passport', 'degree', 'certificate', 'medical', 'background_check', 'other'),
            allowNull: false,
            field: 'document_type'
        },
        documentName: { type: DataTypes.STRING(255), allowNull: false, field: 'document_name' },
        filePath: { type: DataTypes.STRING(500), allowNull: false, field: 'file_path' },
        fileSize: { type: DataTypes.INTEGER, field: 'file_size' },
        mimeType: { type: DataTypes.STRING(100), field: 'mime_type' },
        uploadedBy: { type: DataTypes.INTEGER, allowNull: false, field: 'uploaded_by' },
        issueDate: { type: DataTypes.DATEONLY, field: 'issue_date' },
        expiryDate: { type: DataTypes.DATEONLY, field: 'expiry_date' },
        status: { type: DataTypes.ENUM('valid', 'expired', 'pending_review'), defaultValue: 'valid' },
        notes: { type: DataTypes.TEXT }
    }, {
        tableName: 'user_documents',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id'] },
            { fields: ['document_type'] },
            { fields: ['status'] }
        ]
    });

    UserDocument.associate = (models) => {
        if (models.users) {
            UserDocument.belongsTo(models.users, { foreignKey: 'userId', as: 'user' });
            UserDocument.belongsTo(models.users, { foreignKey: 'uploadedBy', as: 'uploader' });
            if (models.users.rawAttributes.verifiedBy) {
                UserDocument.belongsTo(models.users, { foreignKey: 'verifiedBy', as: 'verifier' });
            }
        }
    };

    return UserDocument;
};









