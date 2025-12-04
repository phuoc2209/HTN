const { Op } = require('sequelize');

module.exports = (models) => {
    const Users = models.users;
    const Departments = models.departments;
    const Documents = models.user_documents;
    const ChangeLogs = models.employee_change_logs;

    const isPrivileged = (req) => {
        const roles = Array.isArray(req.user?.role) ? req.user.role : [req.user?.role];
        return roles.some((role) => ['admin', 'hr', 'manager'].includes(role));
    };

    const serialize = (payload) => (payload && typeof payload.toJSON === 'function' ? payload.toJSON() : payload);

    const logChange = async (userId, changedBy, changeType, previousData, newData, note) => {
        if (!ChangeLogs) return;
        await ChangeLogs.create({
            user_id: userId,
            changed_by: changedBy,
            change_type: changeType,
            previous_data: serialize(previousData),
            new_data: serialize(newData),
            description: note || `Thay đổi ${changeType}`,
            note: note
        });
    };

    const listEmployees = async (req, res, next) => {
        try {
            const whereClause = {
                role: { [Op.notLike]: '%"admin"%' }
            };

            if (req.query.status) {
                whereClause.employment_status = req.query.status;
            }

            const employees = await Users.findAll({
                where: whereClause,
                include: [
                    { model: Departments, as: 'department', attributes: ['id', 'name'], required: false }
                ],
                attributes: { exclude: ['password'] },
                order: [['name', 'ASC']]
            });
            return res.json(employees);
        } catch (e) {
            next(e);
        }
    };

    const getEmployeeById = async (req, res, next) => {
        try {
            const { id } = req.params;
            if (!isPrivileged(req) && req.user?.id !== parseInt(id, 10)) {
                return res.status(403).json({ message: 'Không có quyền xem hồ sơ nhân viên khác' });
            }
            const employee = await Users.findByPk(id, {
                include: [
                    { model: models.departments, as: 'department', required: false }
                ],
                attributes: { exclude: ['password'] }
            });

            if (!employee) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy nhân viên' });
            }

            // Fetch documents separately if needed
            const documents = await models.user_documents.findAll({
                where: { userId: id }
            }).catch(() => []);

            const result = {
                ...employee.toJSON(),
                documents: documents || []
            };

            return res.json(result);
        } catch (error) {
            console.error('Error fetching employee:', error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi lấy thông tin nhân viên',
                error: error.message
            });
        }
    };

    const createEmployee = async (req, res, next) => {
        try {
            const payload = req.body;
            const employee = await Users.create({
                name: payload.name,
                email: payload.email,
                password: payload.password,
                employee_code: payload.employee_code,
                department_id: payload.department_id,
                position: payload.position,
                role: JSON.stringify(payload.role || ['employee']),
                employment_status: payload.employment_status || 'active',
                probation_end_date: payload.probation_end_date,
                manager_id: payload.manager_id,
                hire_date: payload.hire_date,
                work_location: payload.work_location,
                work_mode: payload.work_mode,
                default_shift_id: payload.default_shift_id,
                phone: payload.phone,
                address: payload.address,
                national_id_number: payload.national_id_number,
                national_id_issued_date: payload.national_id_issued_date,
                national_id_issued_place: payload.national_id_issued_place,
                date_of_birth: payload.date_of_birth,
                gender: payload.gender,
                personal_email: payload.personal_email,
                tax_code: payload.tax_code,
                insurance_number: payload.insurance_number,
                base_salary: payload.base_salary || 0
            });

            await logChange(employee.id, req.user?.id, 'create', null, employee, 'Tạo mới nhân viên');

            const result = await Users.findByPk(employee.id, { attributes: { exclude: ['password'] } });
            return res.status(201).json(result);
        } catch (error) {
            return next(error);
        }
    };

    const updateEmployee = async (req, res, next) => {
        try {
            const { id } = req.params;
            const employee = await Users.findByPk(id);
            if (!employee) {
                return res.status(404).json({ message: 'Employee not found' });
            }
            const before = employee.toJSON();
            await employee.update(req.body);
            await logChange(id, req.user?.id, 'update', before, employee, 'Cập nhật hồ sơ');

            const fresh = await Users.findByPk(id, {
                include: [{ model: Departments, as: 'department', attributes: ['id', 'name'] }],
                attributes: { exclude: ['password'] }
            });
            return res.json(fresh);
        } catch (e) {
            next(e);
        }
    };

    const updateEmploymentStatus = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { employment_status, note } = req.body;
            const employee = await Users.findByPk(id);
            if (!employee) return res.status(404).json({ message: 'Employee not found' });

            const before = employee.toJSON();
            await employee.update({
                employment_status,
                last_working_date: req.body.last_working_date || employee.last_working_date
            });
            await logChange(id, req.user?.id, 'status', before, employee, note || 'Cập nhật trạng thái');

            return res.json(employee);
        } catch (error) {
            return next(error);
        }
    };

    const getChangeLogs = async (req, res, next) => {
        try {
            if (!ChangeLogs) return res.json([]);
            const { id } = req.params;
            if (!isPrivileged(req) && req.user?.id !== parseInt(id, 10)) {
                return res.status(403).json({ message: 'Không có quyền xem lịch sử thay đổi' });
            }
            const logs = await ChangeLogs.findAll({
                where: { user_id: id },
                include: [
                    {
                        model: Users,
                        as: 'actor',
                        attributes: ['id', 'name'],
                        required: false
                    }
                ],
                order: [['created_at', 'DESC']]
            });

            // Format logs for frontend
            const formattedLogs = logs.map(log => ({
                id: log.id,
                change_type: log.change_type,
                description: log.description || log.note || `Thay đổi ${log.change_type}`,
                changed_at: log.created_at,
                changed_by_name: log.actor?.name || 'Hệ thống'
            }));

            return res.json(formattedLogs);
        } catch (error) {
            console.error('Error fetching change logs:', error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi lấy lịch sử thay đổi',
                error: error.message
            });
        }
    };

    const deleteEmployee = async (req, res, next) => {
        try {
            const { id } = req.params;
            const deleted = await Users.destroy({ where: { id } });
            if (deleted) {
                return res.status(204).send();
            }
            return res.status(404).json({ message: 'Employee not found' });
        } catch (e) {
            next(e);
        }
    };

    const addDocument = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { documentType, description } = req.body;

            const document = await Documents.create({
                userId: id,
                documentType: documentType || 'other',
                documentName: description || 'Document',
                filePath: '/uploads/temp/' + Date.now(), // Mock path until file upload is implemented
                description: description,
                uploadedBy: req.user?.id,
                uploadedAt: new Date()
            });

            await logChange(id, req.user?.id, 'document', null, document, 'Thêm tài liệu');

            return res.status(201).json({
                success: true,
                message: 'Tài liệu đã được thêm',
                data: document
            });
        } catch (error) {
            console.error('Error adding document:', error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi thêm tài liệu',
                error: error.message
            });
        }
    };

    const updateDocument = async (req, res, next) => {
        try {
            const { employeeId, documentId } = req.params;
            const [updated] = await Documents.update(req.body, { where: { id: documentId, userId: employeeId } });
            if (updated) {
                const document = await Documents.findByPk(documentId);
                await logChange(employeeId, req.user?.id, 'document', null, document, 'Cập nhật tài liệu');
                return res.json(document);
            }
            return res.status(404).json({ message: 'Document not found' });
        } catch (e) {
            next(e);
        }
    };

    const deleteDocument = async (req, res, next) => {
        try {
            const { employeeId, documentId } = req.params;
            const document = await Documents.findByPk(documentId);
            const deleted = await Documents.destroy({ where: { id: documentId, userId: employeeId } });
            if (deleted) {
                await logChange(employeeId, req.user?.id, 'document', document, null, 'Xóa tài liệu');
                return res.status(204).send();
            }
            return res.status(404).json({ message: 'Document not found' });
        } catch (e) {
            next(e);
        }
    };

    return {
        listEmployees,
        getEmployeeById,
        createEmployee,
        updateEmployee,
        updateEmploymentStatus,
        getChangeLogs,
        deleteEmployee,
        addDocument,
        updateDocument,
        deleteDocument
    };
};











