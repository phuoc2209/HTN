module.exports = (sequelize, DataTypes) => {
    const TrainingEnrollment = sequelize.define('training_enrollments', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        trainingId: { type: DataTypes.INTEGER, allowNull: false, field: 'training_id' },
        userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
        enrollmentStatus: {
            type: DataTypes.ENUM('registered', 'confirmed', 'completed', 'cancelled'),
            defaultValue: 'registered',
            field: 'enrollment_status'
        },
        attendanceStatus: {
            type: DataTypes.ENUM('present', 'absent', 'partial'),
            field: 'attendance_status'
        },
        completionRate: { type: DataTypes.DECIMAL(5, 2), defaultValue: 0, field: 'completion_rate' },
        assessmentScore: { type: DataTypes.DECIMAL(5, 2), field: 'assessment_score' },
        certificateUrl: { type: DataTypes.STRING(500), field: 'certificate_url' },
        feedback: { type: DataTypes.TEXT },
        evaluationScore: { type: DataTypes.DECIMAL(5, 2), field: 'evaluation_score', comment: 'Điểm đánh giá sau đào tạo (0-5)' },
        evaluatedBy: { type: DataTypes.INTEGER, field: 'evaluated_by', comment: 'ID người đánh giá' },
        evaluatedAt: { type: DataTypes.DATE, field: 'evaluated_at', comment: 'Thời gian đánh giá' },
        completionCertificateUrl: { type: DataTypes.STRING(500), field: 'completion_certificate_url', comment: 'URL chứng chỉ hoàn thành' },
        enrolledAt: { type: DataTypes.DATE, field: 'enrolled_at', defaultValue: DataTypes.NOW },
        completedAt: { type: DataTypes.DATE, field: 'completed_at' }
    }, {
        tableName: 'training_enrollments',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { unique: true, fields: ['training_id', 'user_id'], name: 'unique_enrollment' },
            { fields: ['training_id'] },
            { fields: ['user_id'] }
        ]
    });

    TrainingEnrollment.associate = (models) => {
        TrainingEnrollment.belongsTo(models.training_programs, { foreignKey: 'trainingId', as: 'program' });
        TrainingEnrollment.belongsTo(models.users, { foreignKey: 'userId', as: 'employee' });
        TrainingEnrollment.belongsTo(models.users, { foreignKey: 'evaluatedBy', as: 'evaluator' });
    };

    return TrainingEnrollment;
};









