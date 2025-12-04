module.exports = (sequelize, DataTypes) => {
    const TrainingProgram = sequelize.define('training_programs', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        programName: { type: DataTypes.STRING(255), allowNull: false, field: 'program_name' },
        description: { type: DataTypes.TEXT },
        trainingType: {
            type: DataTypes.ENUM('internal', 'external', 'online', 'onsite'),
            allowNull: false,
            field: 'training_type'
        },
        provider: { type: DataTypes.STRING(255), field: 'provider' },
        durationHours: { type: DataTypes.INTEGER, field: 'duration_hours', comment: 'Duration in hours' },
        cost: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
        startDate: { type: DataTypes.DATEONLY, field: 'start_date' },
        endDate: { type: DataTypes.DATEONLY, field: 'end_date' },
        location: { type: DataTypes.STRING(255) },
        capacity: { type: DataTypes.INTEGER, field: 'capacity' },
        status: {
            type: DataTypes.ENUM('planned', 'ongoing', 'completed', 'cancelled'),
            defaultValue: 'planned'
        },
        createdBy: { type: DataTypes.INTEGER, field: 'created_by' },
        deletedAt: { type: DataTypes.DATE, field: 'deleted_at' }
    }, {
        tableName: 'training_programs',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        paranoid: true,
        deletedAt: 'deleted_at',
        indexes: [
            { fields: ['start_date', 'end_date'] },
            { fields: ['status'] },
            { fields: ['created_by'] }
        ]
    });

    TrainingProgram.associate = (models) => {
        TrainingProgram.belongsTo(models.users, { foreignKey: 'createdBy', as: 'creator' });
        TrainingProgram.hasMany(models.training_enrollments, { foreignKey: 'trainingId', as: 'enrollments' });
    };

    return TrainingProgram;
};









