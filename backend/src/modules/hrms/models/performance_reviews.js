module.exports = (sequelize, DataTypes) => {
    const PerformanceReview = sequelize.define('performance_reviews', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        userId: { type: DataTypes.INTEGER, allowNull: false, field: 'user_id' },
        reviewerId: { type: DataTypes.INTEGER, allowNull: false, field: 'reviewer_id' },
        reviewPeriodStart: { type: DataTypes.DATEONLY, allowNull: false, field: 'review_period_start' },
        reviewPeriodEnd: { type: DataTypes.DATEONLY, allowNull: false, field: 'review_period_end' },
        reviewType: {
            type: DataTypes.ENUM('probation', 'quarterly', 'annual', 'project_based'),
            allowNull: false,
            field: 'review_type'
        },
        overallRating: { 
            type: DataTypes.DECIMAL(3, 2), 
            comment: 'Điểm từ 0-5',
            field: 'overall_rating'
        },
        strengths: { type: DataTypes.TEXT },
        areasForImprovement: { type: DataTypes.TEXT, field: 'areas_for_improvement' },
        goals: { 
            type: DataTypes.TEXT, 
            comment: 'Mục tiêu cho kỳ tiếp theo'
        },
        comments: { type: DataTypes.TEXT },
        status: {
            type: DataTypes.ENUM('draft', 'submitted', 'reviewed', 'approved'),
            defaultValue: 'draft'
        },
        submittedAt: { type: DataTypes.DATE, field: 'submitted_at' },
        reviewedAt: { type: DataTypes.DATE, field: 'reviewed_at' },
        approvedBy: { type: DataTypes.INTEGER, field: 'approved_by' },
        approvedAt: { type: DataTypes.DATE, field: 'approved_at' }
    }, {
        tableName: 'performance_reviews',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        indexes: [
            { fields: ['user_id'] },
            { fields: ['reviewer_id'] },
            { fields: ['review_period_start', 'review_period_end'] },
            { fields: ['approved_by'] }
        ]
    });

    PerformanceReview.associate = (models) => {
        PerformanceReview.belongsTo(models.users, { foreignKey: 'userId', as: 'employee' });
        PerformanceReview.belongsTo(models.users, { foreignKey: 'reviewerId', as: 'reviewer' });
        PerformanceReview.belongsTo(models.users, { foreignKey: 'approvedBy', as: 'approver' });
    };

    return PerformanceReview;
};






