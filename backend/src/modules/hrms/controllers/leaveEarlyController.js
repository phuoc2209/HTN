module.exports = (models) => {
    const LeaveEarlyRequest = models.leave_early_requests;
    const Users = models.users;

    const createRequest = async (req, res) => {
        try {
            const { request_date, request_type, planned_time, reason } = req.body;
            const user_id = req.user.id;

            // Validate required fields
            if (!request_date || !request_type || !planned_time || !reason) {
                return res.status(400).json({
                    success: false,
                    message: 'Thiếu thông tin bắt buộc'
                });
            }

            // Check if request already exists for this date and type
            const existing = await LeaveEarlyRequest.findOne({
                where: {
                    user_id,
                    request_date,
                    request_type,
                    status: ['pending', 'approved']
                }
            });

            if (existing) {
                return res.status(400).json({
                    success: false,
                    message: 'Đã có yêu cầu cho ngày này'
                });
            }

            const request = await LeaveEarlyRequest.create({
                user_id,
                request_date,
                request_type,
                planned_time,
                reason
            });

            const created = await LeaveEarlyRequest.findByPk(request.id, {
                include: [
                    { model: Users, as: 'employee', attributes: ['id', 'name', 'email'] }
                ]
            });

            return res.status(201).json({
                success: true,
                message: 'Tạo yêu cầu thành công',
                data: created
            });
        } catch (error) {
            console.error('Error creating leave early request:', error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi tạo yêu cầu',
                error: error.message
            });
        }
    };

    const listRequests = async (req, res) => {
        try {
            const { status, user_id, from_date, to_date } = req.query;
            const whereClause = {};

            if (status) whereClause.status = status;
            if (user_id) whereClause.user_id = user_id;
            if (from_date) whereClause.request_date = { [models.Sequelize.Op.gte]: from_date };
            if (to_date) {
                whereClause.request_date = {
                    ...whereClause.request_date,
                    [models.Sequelize.Op.lte]: to_date
                };
            }

            const requests = await LeaveEarlyRequest.findAll({
                where: whereClause,
                include: [
                    { model: Users, as: 'employee', attributes: ['id', 'name', 'email'], required: false },
                    { model: Users, as: 'approver', attributes: ['id', 'name'], required: false }
                ],
                order: [['request_date', 'DESC'], ['created_at', 'DESC']]
            });

            return res.json({
                success: true,
                data: requests
            });
        } catch (error) {
            console.error('Error listing requests:', error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi lấy danh sách yêu cầu',
                error: error.message
            });
        }
    };

    const getMyRequests = async (req, res) => {
        try {
            const user_id = req.user.id;

            const requests = await LeaveEarlyRequest.findAll({
                where: { user_id },
                include: [
                    { model: Users, as: 'approver', attributes: ['id', 'name'], required: false }
                ],
                order: [['request_date', 'DESC']]
            });

            return res.json({
                success: true,
                data: requests
            });
        } catch (error) {
            console.error('Error getting my requests:', error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi lấy yêu cầu của bạn',
                error: error.message
            });
        }
    };

    const approveRequest = async (req, res) => {
        try {
            const { id } = req.params;
            const approved_by = req.user.id;

            const request = await LeaveEarlyRequest.findByPk(id);
            if (!request) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy yêu cầu'
                });
            }

            if (request.status !== 'pending') {
                return res.status(400).json({
                    success: false,
                    message: 'Yêu cầu đã được xử lý'
                });
            }

            await request.update({
                status: 'approved',
                approved_by,
                approved_at: new Date()
            });

            const updated = await LeaveEarlyRequest.findByPk(id, {
                include: [
                    { model: Users, as: 'employee', attributes: ['id', 'name', 'email'] },
                    { model: Users, as: 'approver', attributes: ['id', 'name'] }
                ]
            });

            return res.json({
                success: true,
                message: 'Đã phê duyệt yêu cầu',
                data: updated
            });
        } catch (error) {
            console.error('Error approving request:', error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi phê duyệt yêu cầu',
                error: error.message
            });
        }
    };

    const rejectRequest = async (req, res) => {
        try {
            const { id } = req.params;
            const { rejection_reason } = req.body;
            const approved_by = req.user.id;

            const request = await LeaveEarlyRequest.findByPk(id);
            if (!request) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy yêu cầu'
                });
            }

            if (request.status !== 'pending') {
                return res.status(400).json({
                    success: false,
                    message: 'Yêu cầu đã được xử lý'
                });
            }

            await request.update({
                status: 'rejected',
                approved_by,
                approved_at: new Date(),
                rejection_reason: rejection_reason || 'Không được phê duyệt'
            });

            const updated = await LeaveEarlyRequest.findByPk(id, {
                include: [
                    { model: Users, as: 'employee', attributes: ['id', 'name', 'email'] },
                    { model: Users, as: 'approver', attributes: ['id', 'name'] }
                ]
            });

            return res.json({
                success: true,
                message: 'Đã từ chối yêu cầu',
                data: updated
            });
        } catch (error) {
            console.error('Error rejecting request:', error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi từ chối yêu cầu',
                error: error.message
            });
        }
    };

    const deleteRequest = async (req, res) => {
        try {
            const { id } = req.params;
            const user_id = req.user.id;

            const request = await LeaveEarlyRequest.findByPk(id);
            if (!request) {
                return res.status(404).json({
                    success: false,
                    message: 'Không tìm thấy yêu cầu'
                });
            }

            // Only allow deletion of own pending requests
            if (request.user_id !== user_id && !['admin', 'hr'].includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: 'Không có quyền xóa yêu cầu này'
                });
            }

            if (request.status !== 'pending') {
                return res.status(400).json({
                    success: false,
                    message: 'Chỉ có thể xóa yêu cầu đang chờ'
                });
            }

            await request.destroy();

            return res.json({
                success: true,
                message: 'Đã xóa yêu cầu'
            });
        } catch (error) {
            console.error('Error deleting request:', error);
            return res.status(500).json({
                success: false,
                message: 'Lỗi xóa yêu cầu',
                error: error.message
            });
        }
    };

    return {
        createRequest,
        listRequests,
        getMyRequests,
        approveRequest,
        rejectRequest,
        deleteRequest
    };
};
