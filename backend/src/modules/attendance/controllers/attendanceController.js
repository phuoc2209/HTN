module.exports = (models) => {
    const AttendanceRecord = models.AttendanceRecord || models.attendance_records;
    const Shift = models.Shift || models.shifts;
    const AttendanceSetting = models.AttendanceSetting || models.attendance_settings;
    const User = models.User || models.users;
    const Sequelize = models.Sequelize || require('sequelize');

    const safeNumber = (value, fallback = 0) => {
        const parsed = parseFloat(value);
        return Number.isFinite(parsed) ? parsed : fallback;
    };

    const getRoles = (req) => {
        if (!req.user?.role) return [];
        return Array.isArray(req.user.role) ? req.user.role : [req.user.role];
    };

    const canViewAll = (req) => {
        const roles = getRoles(req);
        return roles.some((role) => ['admin', 'hr', 'manager'].includes(role));
    };

    const checkin = async (req, res, next) => {
        try {
            const { location = null, note = '' } = req.body;
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ success: false, message: 'Thiếu thông tin người dùng' });
            }

            const today = new Date().toISOString().split('T')[0];
            const currentTime = new Date().toTimeString().split(' ')[0];

            const record = await AttendanceRecord.create({
                userId,
                date: today,
                checkinTime: currentTime,
                location,
                note,
                status: 'present'
            });

            return res.json({ success: true, data: record });
        } catch (error) {
            if (error?.original?.code === 'ER_NO_SUCH_TABLE') {
                return res.json({ success: true, data: null });
            }
            return next(error);
        }
    };

    const checkout = async (req, res, next) => {
        try {
            const { location = null, note = '' } = req.body;
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({ success: false, message: 'Thiếu thông tin người dùng' });
            }

            const today = new Date().toISOString().split('T')[0];
            const currentTime = new Date().toTimeString().split(' ')[0];

            const record = await AttendanceRecord.findOne({ where: { userId, date: today } });

            if (!record) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy bản ghi chấm công hôm nay' });
            }

            // Calculate work hours and overtime
            let workHours = 0;
            let overtimeHours = 0;

            if (record.checkinTime && currentTime) {
                const checkin = new Date(`2000-01-01T${record.checkinTime}`);
                const checkout = new Date(`2000-01-01T${currentTime}`);

                // Handle overnight shifts
                if (checkout < checkin) {
                    checkout.setDate(checkout.getDate() + 1);
                }

                const diffMs = checkout - checkin;
                workHours = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;

                // Calculate overtime (assuming 8 hours standard)
                const standardWorkHours = 8;
                overtimeHours = Math.max(0, Math.round((workHours - standardWorkHours) * 100) / 100);
            }

            await record.update({
                checkoutTime: currentTime,
                location: location || record.location,
                note: note || record.note,
                workHours,
                overtimeHours
            });

            return res.json({ success: true, data: record });
        } catch (error) {
            if (error?.original?.code === 'ER_NO_SUCH_TABLE') {
                return res.json({ success: true, data: null });
            }
            return next(error);
        }
    };

    const list = async (req, res, next) => {
        try {
            const whereClause = {};
            if (req.query.fromDate && req.query.toDate) {
                whereClause.date = {
                    [Sequelize.Op.between]: [req.query.fromDate, req.query.toDate]
                };
            }

            if (canViewAll(req) && req.query.userId) {
                whereClause.userId = req.query.userId;
            } else {
                whereClause.userId = req.user?.id;
            }

            const include = [];
            if (canViewAll(req)) {
                include.push({
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email', 'employee_code', 'department_id']
                });
            }

            const records = await AttendanceRecord.findAll({
                where: whereClause,
                include,
                order: [['date', 'DESC'], ['checkinTime', 'DESC']]
            });
            return res.json(records);
        } catch (error) {
            return next(error);
        }
    };

    const getToday = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.json(null);
            }

            const today = new Date().toISOString().split('T')[0];
            const record = await AttendanceRecord.findOne({ where: { userId, date: today } });
            return res.json(record || null);
        } catch (error) {
            return next(error);
        }
    };

    const checkStatus = async (req, res, next) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.json({ isCheckedIn: false, attendance: null });
            }

            const today = new Date().toISOString().split('T')[0];
            const record = await AttendanceRecord.findOne({ where: { userId, date: today } });

            const isCheckedIn = Boolean(record?.checkinTime && !record?.checkoutTime);
            return res.json({ isCheckedIn, attendance: record });
        } catch (error) {
            return next(error);
        }
    };

    const checkGeofencing = async (req, res, next) => {
        try {
            const { lat, lng } = req.body;
            if (typeof lat !== 'number' || typeof lng !== 'number') {
                return res.status(400).json({ success: false, message: 'Tọa độ không hợp lệ' });
            }

            const Op = Sequelize.Op;
            const settings = await AttendanceSetting.findAll({
                where: {
                    settingKey: {
                        [Op.in]: ['company_latitude', 'company_longitude', 'geofencing_radius']
                    }
                }
            });

            const getSetting = (key) => settings.find((item) => item.settingKey === key)?.settingValue;
            const companyLat = parseFloat(getSetting('company_latitude')) || 10.762622;
            const companyLng = parseFloat(getSetting('company_longitude')) || 106.660172;
            const radius = parseFloat(getSetting('geofencing_radius')) || 0.01;

            const distance = Math.sqrt(
                Math.pow(lat - companyLat, 2) + Math.pow(lng - companyLng, 2)
            );

            return res.json({ isWithinRadius: distance <= radius, distance, radius });
        } catch (error) {
            return next(error);
        }
    };

    const getSettings = async (req, res) => {
        try {
            const settings = await AttendanceSetting.findAll({
                attributes: ['id', 'settingKey', 'settingValue', 'description', 'isActive']
            });
            return res.json(settings.map((setting) => ({
                id: setting.id,
                settingKey: setting.settingKey,
                settingValue: setting.settingValue,
                description: setting.description,
                isActive: setting.isActive === true || setting.isActive === 1
            })));
        } catch (error) {
            console.error('getSettings error:', error);
            return res.json([]);
        }
    };

    const getCurrentShift = async (req, res) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.json(null);
            }

            const user = await User.findByPk(userId);
            if (!user) {
                return res.json(null);
            }

            const shift = await Shift.findOne({ order: [['startTime', 'ASC']] });
            return res.json(shift || null);
        } catch (error) {
            console.error('Error in getCurrentShift:', error);
            return res.json(null);
        }
    };

    const getSummary = async (req, res) => {
        try {
            const { fromDate, toDate, departmentId } = req.query;
            const Op = Sequelize.Op;
            const whereClause = {};

            if (fromDate && toDate) {
                whereClause.date = { [Op.between]: [fromDate, toDate] };
            }

            const includeUser = {
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'email', 'employee_code', 'department_id'],
                include: []
            };

            if (models.departments) {
                includeUser.include.push({
                    model: models.departments,
                    as: 'department',
                    attributes: ['id', 'name']
                });
            }

            if (departmentId) {
                includeUser.where = { department_id: parseInt(departmentId, 10) };
            }

            const records = await AttendanceRecord.findAll({
                where: whereClause,
                include: [includeUser],
                order: [['date', 'DESC']]
            });

            const totalRecords = records.length;
            const presentCount = records.filter((r) => r.status === 'present').length;
            const absentCount = records.filter((r) => r.status === 'absent').length;
            const leaveCount = records.filter((r) => r.status === 'leave').length;
            const lateCount = records.filter((r) => r.status === 'late').length;
            const totalWorkHours = records.reduce((sum, r) => sum + safeNumber(r.workHours), 0);
            const totalOvertimeHours = records.reduce((sum, r) => sum + safeNumber(r.overtimeHours), 0);

            return res.json({
                totalRecords,
                presentCount,
                absentCount,
                leaveCount,
                lateCount,
                totalWorkHours: totalWorkHours.toFixed(2),
                totalOvertimeHours: totalOvertimeHours.toFixed(2),
                attendanceRate: totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(2) : 0
            });
        } catch (error) {
            console.error('Get summary error:', error);
            return res.json({
                totalRecords: 0,
                presentCount: 0,
                absentCount: 0,
                leaveCount: 0,
                lateCount: 0,
                totalWorkHours: 0,
                totalOvertimeHours: 0,
                attendanceRate: 0
            });
        }
    };

    const exportAttendance = async (req, res) => {
        try {
            const { fromDate, toDate, userId, departmentId } = req.query;
            const Op = Sequelize.Op;
            const whereClause = {};

            if (fromDate && toDate) {
                whereClause.date = { [Op.between]: [fromDate, toDate] };
            }
            if (userId) {
                whereClause.userId = parseInt(userId, 10);
            }

            const includeUser = {
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'email', 'employee_code', 'department_id'],
                include: []
            };

            if (models.departments) {
                includeUser.include.push({
                    model: models.departments,
                    as: 'department',
                    attributes: ['id', 'name']
                });
            }

            if (departmentId) {
                includeUser.where = { department_id: parseInt(departmentId, 10) };
            }

            const records = await AttendanceRecord.findAll({
                where: whereClause,
                include: [includeUser],
                order: [['date', 'DESC'], ['userId', 'ASC']]
            });

            const csvRows = [
                ['Employee Code', 'Name', 'Department', 'Date', 'Check In', 'Check Out', 'Work Hours', 'Overtime Hours', 'Status', 'Note']
            ];

            records.forEach((record) => {
                csvRows.push([
                    record.user?.employee_code || '',
                    record.user?.name || '',
                    record.user?.department?.name || '',
                    record.date || '',
                    record.checkinTime || '',
                    record.checkoutTime || '',
                    safeNumber(record.workHours, 0),
                    safeNumber(record.overtimeHours, 0),
                    record.status || '',
                    record.note || ''
                ]);
            });

            const csv = csvRows
                .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
                .join('\n');

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="attendance_${new Date().toISOString().split('T')[0]}.csv"`);
            res.setHeader('Content-Encoding', 'utf-8');
            return res.send('\ufeff' + csv);
        } catch (error) {
            console.error('Export attendance error:', error);
            return res.status(500).json({ message: 'Export failed' });
        }
    };

    return {
        checkin,
        checkout,
        list,
        getToday,
        checkStatus,
        checkGeofencing,
        getSettings,
        getCurrentShift,
        getSummary,
        export: exportAttendance
    };
};






























