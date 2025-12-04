const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Device = sequelize.define('Device', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        device_name: {
            type: DataTypes.STRING(200),
            allowNull: false
        },
        device_type: {
            type: DataTypes.STRING(100),
            allowNull: true,
            comment: 'Laptop, Desktop, Phone, etc.'
        },
        serial_number: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        assigned_to: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        license: {
            type: DataTypes.STRING(200),
            allowNull: true,
            comment: 'Software license'
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: 'devices',
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['assigned_to'] },
            { fields: ['device_type'] }
        ]
    });

    Device.associate = (models) => {
        Device.belongsTo(models.User, {
            foreignKey: 'assigned_to',
            as: 'assignedUser'
        });
    };

    return Device;
};
