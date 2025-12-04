const { Op } = require('sequelize');

module.exports = (models) => {
    const listTrainingPrograms = async (req, res, next) => {
        try {
            const { status, trainingType } = req.query;
            const whereClause = {};

            if (status) whereClause.status = status;
            if (trainingType) whereClause.trainingType = trainingType;

            const programs = await models.training_programs.findAll({
                where: whereClause,
                include: [
                    {
                        model: models.users,
                        as: 'creator',
                        attributes: ['id', 'name'],
                        required: false
                    },
                    {
                        model: models.training_enrollments,
                        as: 'enrollments',
                        required: false
                    }
                ],
                order: [['startDate', 'DESC']]
            });
            return res.json(programs);
        } catch (e) {
            console.error('Error listing training programs:', e);
            return res.status(500).json({
                success: false,
                message: 'Failed to fetch training programs',
                error: e.message
            });
        }
    };

    const createTrainingProgram = async (req, res, next) => {
        try {
            req.body.createdBy = req.user.id;
            const program = await models.training_programs.create(req.body);
            const created = await models.training_programs.findByPk(program.id, {
                include: [{ model: models.users, as: 'creator', attributes: ['id', 'name'] }]
            });
            return res.status(201).json(created);
        } catch (e) {
            next(e);
        }
    };

    const updateTrainingProgram = async (req, res, next) => {
        try {
            const { id } = req.params;
            const [updated] = await models.training_programs.update(req.body, { where: { id } });
            if (updated) {
                const program = await models.training_programs.findByPk(id);
                return res.json(program);
            }
            return res.status(404).json({ message: 'Training program not found' });
        } catch (e) {
            next(e);
        }
    };

    const listEnrollments = async (req, res, next) => {
        try {
            const { trainingId, userId, enrollmentStatus } = req.query;
            const whereClause = {};

            if (trainingId) whereClause.trainingId = trainingId;
            if (userId) whereClause.userId = userId;
            if (enrollmentStatus) whereClause.enrollmentStatus = enrollmentStatus;

            const enrollments = await models.training_enrollments.findAll({
                where: whereClause,
                include: [
                    { model: models.training_programs, as: 'program', attributes: ['id', 'programName', 'trainingType'] },
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email'] }
                ],
                order: [['enrolledAt', 'DESC']]
            });
            return res.json(enrollments);
        } catch (e) {
            next(e);
        }
    };

    const enrollEmployee = async (req, res, next) => {
        try {
            if (!req.body.enrolledAt) {
                req.body.enrolledAt = new Date();
            }
            const enrollment = await models.training_enrollments.create(req.body);
            const created = await models.training_enrollments.findByPk(enrollment.id, {
                include: [
                    { model: models.training_programs, as: 'program', attributes: ['id', 'programName', 'trainingType'] },
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email'] }
                ]
            });
            return res.status(201).json(created);
        } catch (e) {
            next(e);
        }
    };

    const updateEnrollment = async (req, res, next) => {
        try {
            const { id } = req.params;
            const [updated] = await models.training_enrollments.update(req.body, { where: { id } });
            if (updated) {
                const enrollment = await models.training_enrollments.findByPk(id, {
                    include: [
                        { model: models.training_programs, as: 'program', attributes: ['id', 'programName', 'trainingType'] },
                        { model: models.users, as: 'employee', attributes: ['id', 'name', 'email'] }
                    ]
                });
                return res.json(enrollment);
            }
            return res.status(404).json({ message: 'Enrollment not found' });
        } catch (e) {
            next(e);
        }
    };

    const submitEvaluation = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { evaluationScore, feedback, completionCertificateUrl } = req.body;
            const evaluatedBy = req.user?.id;

            if (!evaluationScore || evaluationScore < 0 || evaluationScore > 5) {
                return res.status(400).json({ message: 'Điểm đánh giá phải từ 0 đến 5' });
            }

            const enrollment = await models.training_enrollments.findByPk(id);
            if (!enrollment) {
                return res.status(404).json({ message: 'Không tìm thấy đăng ký đào tạo' });
            }

            if (enrollment.enrollmentStatus !== 'completed') {
                return res.status(400).json({ message: 'Chỉ có thể đánh giá sau khi hoàn thành đào tạo' });
            }

            await enrollment.update({
                evaluationScore,
                feedback,
                completionCertificateUrl,
                evaluatedBy,
                evaluatedAt: new Date()
            });

            const updated = await models.training_enrollments.findByPk(id, {
                include: [
                    { model: models.training_programs, as: 'program', attributes: ['id', 'programName', 'trainingType'] },
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email'] },
                    { model: models.users, as: 'evaluator', attributes: ['id', 'name'] }
                ]
            });

            return res.json(updated);
        } catch (e) {
            next(e);
        }
    };

    const getEvaluationResults = async (req, res, next) => {
        try {
            const { trainingId, userId } = req.query;
            const whereClause = {
                evaluationScore: { [Op.ne]: null }
            };

            if (trainingId) whereClause.trainingId = trainingId;
            if (userId) whereClause.userId = userId;

            const evaluations = await models.training_enrollments.findAll({
                where: whereClause,
                include: [
                    { model: models.training_programs, as: 'program', attributes: ['id', 'programName', 'trainingType', 'startDate', 'endDate'] },
                    { model: models.users, as: 'employee', attributes: ['id', 'name', 'email', 'employee_code'] },
                    { model: models.users, as: 'evaluator', attributes: ['id', 'name'] }
                ],
                order: [['evaluatedAt', 'DESC']]
            });

            return res.json(evaluations);
        } catch (e) {
            next(e);
        }
    };

    const deleteTrainingProgram = async (req, res, next) => {
        try {
            const { id } = req.params;
            const program = await models.training_programs.findByPk(id);

            if (!program) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy chương trình đào tạo' });
            }

            await program.destroy();
            res.json({ success: true, message: 'Đã xóa chương trình đào tạo thành công' });
        } catch (error) {
            return next(error);
        }
    };

    const evaluateEnrollment = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { evaluationScore, feedback } = req.body;

            const enrollment = await models.training_enrollments.findByPk(id);

            if (!enrollment) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy đăng ký đào tạo' });
            }

            if (enrollment.enrollmentStatus !== 'completed') {
                return res.status(400).json({ success: false, message: 'Chỉ có thể đánh giá các khóa đã hoàn thành' });
            }

            await enrollment.update({
                evaluationScore,
                feedback,
                evaluatedBy: req.user?.id,
                evaluatedAt: new Date()
            });

            const updated = await models.training_enrollments.findByPk(id, {
                include: [
                    { model: models.training_programs, as: 'program' },
                    { model: models.users, as: 'employee' }
                ]
            });

            res.json({ success: true, data: updated, message: 'Đã đánh giá thành công' });
        } catch (error) {
            return next(error);
        }
    };

    const deleteEnrollment = async (req, res, next) => {
        try {
            const { id } = req.params;
            const enrollment = await models.training_enrollments.findByPk(id);

            if (!enrollment) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy đăng ký đào tạo' });
            }

            await enrollment.destroy();
            res.json({ success: true, message: 'Đã xóa đăng ký đào tạo thành công' });
        } catch (error) {
            return next(error);
        }
    };

    return {
        listTrainingPrograms,
        createTrainingProgram,
        updateTrainingProgram,
        deleteTrainingProgram,
        listEnrollments,
        enrollEmployee,
        updateEnrollment,
        submitEvaluation,
        getEvaluationResults,
        evaluateEnrollment,
        deleteEnrollment
    };
};










