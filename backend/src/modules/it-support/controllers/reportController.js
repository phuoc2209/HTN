const ExcelJS = require('exceljs');
const { Op } = require('sequelize');

module.exports = (models) => {
    const Ticket = models.Ticket || models.tickets;
    const TicketCategory = models.TicketCategory || models.ticket_categories;
    const User = models.User || models.users;
    const Device = models.Device || models.devices;
    const KnowledgeBase = models.KnowledgeBase || models.knowledge_base;

    // Get dashboard statistics
    const getStatistics = async (req, res, next) => {
        try {
            const { start_date, end_date } = req.query;
            const where = {};

            if (start_date && end_date) {
                where.created_at = {
                    [Op.between]: [new Date(start_date), new Date(end_date)]
                };
            }

            // Total tickets
            const totalTickets = await Ticket.count({ where });

            // Open tickets
            const openTickets = await Ticket.count({
                where: {
                    ...where,
                    status: { [Op.in]: ['new', 'assigned', 'in_progress', 'reopened'] }
                }
            });

            // Resolved today
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const resolvedToday = await Ticket.count({
                where: {
                    resolved_at: { [Op.gte]: today }
                }
            });

            // SLA compliance
            const totalWithSLA = await Ticket.count({
                where: {
                    ...where,
                    sla_deadline: { [Op.ne]: null }
                }
            });
            const overdueTickets = await Ticket.count({
                where: {
                    ...where,
                    is_overdue: true
                }
            });
            const slaCompliance = totalWithSLA > 0
                ? ((totalWithSLA - overdueTickets) / totalWithSLA * 100).toFixed(2)
                : 100;

            // Average resolution time (in hours)
            const resolvedTickets = await Ticket.findAll({
                where: {
                    ...where,
                    resolved_at: { [Op.ne]: null }
                },
                attributes: ['created_at', 'resolved_at']
            });

            let avgResolutionTime = 0;
            if (resolvedTickets.length > 0) {
                const totalTime = resolvedTickets.reduce((sum, ticket) => {
                    const diff = new Date(ticket.resolved_at) - new Date(ticket.created_at);
                    return sum + (diff / (1000 * 60 * 60)); // Convert to hours
                }, 0);
                avgResolutionTime = (totalTime / resolvedTickets.length).toFixed(2);
            }

            // By status
            const byStatus = await Ticket.findAll({
                where,
                attributes: [
                    'status',
                    [models.sequelize.fn('COUNT', models.sequelize.col('id')), 'count']
                ],
                group: ['status'],
                raw: true
            });

            // By category
            const byCategory = await Ticket.findAll({
                where,
                include: [{ model: TicketCategory, as: 'category', attributes: ['name'] }],
                attributes: [
                    'category_id',
                    [models.sequelize.fn('COUNT', models.sequelize.col('Ticket.id')), 'count']
                ],
                group: ['category_id', 'category.id', 'category.name'],
                raw: true
            });

            // Trend (last 30 days)
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            const trend = await Ticket.findAll({
                where: {
                    created_at: { [Op.gte]: thirtyDaysAgo }
                },
                attributes: [
                    [models.sequelize.fn('DATE', models.sequelize.col('created_at')), 'date'],
                    [models.sequelize.fn('COUNT', models.sequelize.col('id')), 'count']
                ],
                group: [models.sequelize.fn('DATE', models.sequelize.col('created_at'))],
                order: [[models.sequelize.fn('DATE', models.sequelize.col('created_at')), 'ASC']],
                raw: true
            });

            res.json({
                totalTickets,
                openTickets,
                resolvedToday,
                slaCompliance: parseFloat(slaCompliance),
                avgResolutionTime: parseFloat(avgResolutionTime),
                byStatus,
                byCategory,
                trend
            });
        } catch (error) {
            next(error);
        }
    };

    // Get SLA compliance report
    const getSLACompliance = async (req, res, next) => {
        try {
            const { start_date, end_date } = req.query;
            const where = {};

            if (start_date && end_date) {
                where.created_at = {
                    [Op.between]: [new Date(start_date), new Date(end_date)]
                };
            }

            const tickets = await Ticket.findAll({
                where: {
                    ...where,
                    sla_deadline: { [Op.ne]: null }
                },
                include: [
                    { model: TicketCategory, as: 'category', attributes: ['name', 'sla_hours'] }
                ],
                attributes: ['id', 'ticket_number', 'title', 'created_at', 'resolved_at', 'sla_deadline', 'is_overdue'],
                order: [['created_at', 'DESC']]
            });

            const summary = {
                total: tickets.length,
                onTime: tickets.filter(t => !t.is_overdue).length,
                overdue: tickets.filter(t => t.is_overdue).length,
                compliance: tickets.length > 0
                    ? ((tickets.filter(t => !t.is_overdue).length / tickets.length) * 100).toFixed(2)
                    : 100
            };

            res.json({ summary, tickets });
        } catch (error) {
            next(error);
        }
    };

    // Export Ticket Log (Sheet 1)
    const exportTicketLog = async (req, res, next) => {
        try {
            const { start_date, end_date } = req.query;
            const where = {};

            if (start_date && end_date) {
                where.created_at = {
                    [Op.between]: [new Date(start_date), new Date(end_date)]
                };
            }

            const tickets = await Ticket.findAll({
                where,
                include: [
                    { model: TicketCategory, as: 'category' },
                    { model: User, as: 'requester', attributes: ['name'] },
                    { model: User, as: 'assignedUser', attributes: ['name'] }
                ],
                order: [['created_at', 'DESC']]
            });

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Ticket log');

            // Title row
            worksheet.mergeCells('A1:M1');
            const titleCell = worksheet.getCell('A1');
            titleCell.value = 'NHẬT KÝ QUẢN LÝ TICKET (TICKET LOGS)';
            titleCell.font = { bold: true, size: 14, color: { argb: 'FF000000' } };
            titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
            titleCell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFFFFFFF' }
            };
            worksheet.getRow(1).height = 25;

            // Header row
            const headers = [
                'STT',
                'Tình trạng\nStatus',
                'Phân loại\nCategory',
                'Mức độ ưu tiên\nPriority level',
                'Mô tả\nTicket description',
                'Người yêu cầu\nRequester',
                'Ngày tạo',
                'Người xử lý',
                'Ngày bắt đầu',
                'Ngày hoàn thành',
                'Trạng thái\ncompletion',
                'Ghi chú & Hướng dẫn xử lý\nSolution & Implementation Approach',
                'Ghi chú/Ý kiến của người gửi yêu cầu\nComments/Opinions on TWPC'
            ];

            worksheet.getRow(2).values = headers;
            worksheet.getRow(2).font = { bold: true, color: { argb: 'FFFFFFFF' } };
            worksheet.getRow(2).fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF00B050' }
            };
            worksheet.getRow(2).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            worksheet.getRow(2).height = 40;

            // Column widths
            worksheet.columns = [
                { width: 5 },   // STT
                { width: 15 },  // Status
                { width: 20 },  // Category
                { width: 15 },  // Priority
                { width: 40 },  // Description
                { width: 20 },  // Requester
                { width: 12 },  // Created
                { width: 20 },  // Assigned
                { width: 12 },  // Started
                { width: 12 },  // Resolved
                { width: 15 },  // Completion
                { width: 50 },  // Resolution notes
                { width: 50 }   // Feedback
            ];

            // Data rows
            tickets.forEach((ticket, index) => {
                const row = worksheet.addRow([
                    index + 1,
                    ticket.status,
                    ticket.category?.name || '',
                    ticket.priority,
                    ticket.description,
                    ticket.requester?.name || '',
                    ticket.created_at ? new Date(ticket.created_at).toLocaleDateString('vi-VN') : '',
                    ticket.assignedUser?.name || '',
                    ticket.started_at ? new Date(ticket.started_at).toLocaleDateString('vi-VN') : '',
                    ticket.resolved_at ? new Date(ticket.resolved_at).toLocaleDateString('vi-VN') : '',
                    ticket.status,
                    ticket.resolution_notes || '',
                    ticket.requester_feedback || ''
                ]);

                // Borders
                row.eachCell((cell) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    };
                    cell.alignment = { vertical: 'top', wrapText: true };
                });
            });

            // Add borders to header
            worksheet.getRow(2).eachCell((cell) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                };
            });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=ticket_log_${Date.now()}.xlsx`);

            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            next(error);
        }
    };

    // Export Q&A (Sheet 2)
    const exportQA = async (req, res, next) => {
        try {
            const articles = await KnowledgeBase.findAll({
                where: { status: 'published' },
                include: [{ model: User, as: 'author', attributes: ['name'] }],
                order: [['created_at', 'DESC']]
            });

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Q&A');

            // Title row
            worksheet.mergeCells('A1:E1');
            const titleCell = worksheet.getCell('A1');
            titleCell.value = 'HỎI & ĐÁP (Questions & Answers)';
            titleCell.font = { bold: true, size: 14, color: { argb: 'FF800080' } };
            titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
            worksheet.getRow(1).height = 25;

            // Subtitle
            worksheet.mergeCells('A2:E2');
            const subtitleCell = worksheet.getCell('A2');
            subtitleCell.value = 'PROJECT: Support record of IT Support Services for Tra Vinh Wind Power';
            subtitleCell.font = { size: 10 };
            subtitleCell.alignment = { horizontal: 'center' };

            // Header row
            const headers = [
                'STT',
                'Câu hỏi\nQuestion',
                'Trả lời\nAnswer',
                'Người đề xuất Requester',
                'Định hướng & Bước giải quyết\nComments/Opinions on TWPC'
            ];

            worksheet.getRow(3).values = headers;
            worksheet.getRow(3).font = { bold: true, color: { argb: 'FFFFFFFF' } };
            worksheet.getRow(3).fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF00B050' }
            };
            worksheet.getRow(3).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            worksheet.getRow(3).height = 30;

            // Column widths
            worksheet.columns = [
                { width: 5 },   // STT
                { width: 40 },  // Question
                { width: 60 },  // Answer
                { width: 20 },  // Author
                { width: 50 }   // Solution steps
            ];

            // Data rows
            articles.forEach((article, index) => {
                const row = worksheet.addRow([
                    index + 1,
                    article.title,
                    article.content,
                    article.author?.name || '',
                    article.solution_steps || ''
                ]);

                // Borders
                row.eachCell((cell) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    };
                    cell.alignment = { vertical: 'top', wrapText: true };
                });
            });

            // Add borders to header
            worksheet.getRow(3).eachCell((cell) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                };
            });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=qa_${Date.now()}.xlsx`);

            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            next(error);
        }
    };

    // Export Master Data (Sheet 3)
    const exportMasterData = async (req, res, next) => {
        try {
            const users = await User.findAll({
                where: { status: 'active' },
                order: [['name', 'ASC']]
            });

            const devices = await Device.findAll({
                include: [{ model: User, as: 'assignedUser', attributes: ['id', 'name'] }]
            });

            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Master data');

            // Title row
            worksheet.mergeCells('A1:G1');
            const titleCell = worksheet.getCell('A1');
            titleCell.value = 'MASTER LIST';
            titleCell.font = { bold: true, size: 14 };
            titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
            worksheet.getRow(1).height = 25;

            // List users section
            worksheet.getCell('A2').value = 'List users';
            worksheet.getCell('A2').font = { bold: true };
            worksheet.getCell('A2').fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFFFFF00' }
            };

            // Header row
            const headers = ['', 'License', 'Email', 'Devices', 'Note', 'Supporter'];
            worksheet.getRow(2).values = headers;
            worksheet.getRow(2).font = { bold: true };
            worksheet.getRow(2).fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FFFFFF00' }
            };

            // Column widths
            worksheet.columns = [
                { width: 25 },  // Name
                { width: 30 },  // License
                { width: 30 },  // Email
                { width: 25 },  // Devices
                { width: 30 },  // Note
                { width: 20 },  // Supporter
                { width: 15 }   // Extra
            ];

            // Data rows
            users.forEach((user) => {
                const userDevices = devices.filter(d => d.assigned_to === user.id);
                const deviceNames = userDevices.map(d => d.device_name).join(', ');
                const licenses = userDevices.map(d => d.license).filter(Boolean).join(', ');

                const row = worksheet.addRow([
                    user.name,
                    licenses || 'Microsoft 365 Business Standard',
                    user.email,
                    deviceNames || '',
                    '',
                    '' // Supporter field
                ]);

                row.eachCell((cell) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    };
                });
            });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=master_data_${Date.now()}.xlsx`);

            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            next(error);
        }
    };

    // Export All (3 sheets in 1 file)
    const exportAll = async (req, res, next) => {
        try {
            const { start_date, end_date } = req.query;
            const where = {};

            if (start_date && end_date) {
                where.created_at = {
                    [Op.between]: [new Date(start_date), new Date(end_date)]
                };
            }

            const workbook = new ExcelJS.Workbook();

            // Sheet 1: Ticket Log
            const ticketSheet = workbook.addWorksheet('Ticket log');
            const tickets = await Ticket.findAll({
                where,
                include: [
                    { model: TicketCategory, as: 'category' },
                    { model: User, as: 'requester', attributes: ['name'] },
                    { model: User, as: 'assignedUser', attributes: ['name'] }
                ],
                order: [['created_at', 'DESC']]
            });

            // ... (same logic as exportTicketLog for Sheet 1)
            ticketSheet.mergeCells('A1:M1');
            ticketSheet.getCell('A1').value = 'NHẬT KÝ QUẢN LÝ TICKET (TICKET LOGS)';
            ticketSheet.getCell('A1').font = { bold: true, size: 14 };
            ticketSheet.getCell('A1').alignment = { horizontal: 'center' };

            const ticketHeaders = ['STT', 'Tình trạng\nStatus', 'Phân loại\nCategory', 'Mức độ ưu tiên\nPriority level', 'Mô tả\nTicket description', 'Người yêu cầu\nRequester', 'Ngày tạo', 'Người xử lý', 'Ngày bắt đầu', 'Ngày hoàn thành', 'Trạng thái\ncompletion', 'Ghi chú & Hướng dẫn xử lý', 'Ghi chú/Ý kiến của người gửi'];
            ticketSheet.getRow(2).values = ticketHeaders;
            ticketSheet.getRow(2).font = { bold: true, color: { argb: 'FFFFFFFF' } };
            ticketSheet.getRow(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF00B050' } };

            tickets.forEach((ticket, index) => {
                ticketSheet.addRow([
                    index + 1, ticket.status, ticket.category?.name || '', ticket.priority,
                    ticket.description, ticket.requester?.name || '',
                    ticket.created_at ? new Date(ticket.created_at).toLocaleDateString('vi-VN') : '',
                    ticket.assignedUser?.name || '',
                    ticket.started_at ? new Date(ticket.started_at).toLocaleDateString('vi-VN') : '',
                    ticket.resolved_at ? new Date(ticket.resolved_at).toLocaleDateString('vi-VN') : '',
                    ticket.status, ticket.resolution_notes || '', ticket.requester_feedback || ''
                ]);
            });

            // Sheet 2: Q&A
            const qaSheet = workbook.addWorksheet('Q&A');
            const articles = await KnowledgeBase.findAll({
                where: { status: 'published' },
                include: [{ model: User, as: 'author', attributes: ['name'] }]
            });

            qaSheet.mergeCells('A1:E1');
            qaSheet.getCell('A1').value = 'HỎI & ĐÁP (Questions & Answers)';
            qaSheet.getCell('A1').font = { bold: true, size: 14, color: { argb: 'FF800080' } };
            qaSheet.getCell('A1').alignment = { horizontal: 'center' };

            const qaHeaders = ['STT', 'Câu hỏi\nQuestion', 'Trả lời\nAnswer', 'Người đề xuất', 'Định hướng & Bước giải quyết'];
            qaSheet.getRow(3).values = qaHeaders;
            qaSheet.getRow(3).font = { bold: true, color: { argb: 'FFFFFFFF' } };
            qaSheet.getRow(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF00B050' } };

            articles.forEach((article, index) => {
                qaSheet.addRow([
                    index + 1, article.title, article.content,
                    article.author?.name || '', article.solution_steps || ''
                ]);
            });

            // Sheet 3: Master Data
            const masterSheet = workbook.addWorksheet('Master data');
            const users = await User.findAll({ where: { status: 'active' } });
            const devices = await Device.findAll({
                include: [{ model: User, as: 'assignedUser', attributes: ['id', 'name'] }]
            });

            masterSheet.mergeCells('A1:G1');
            masterSheet.getCell('A1').value = 'MASTER LIST';
            masterSheet.getCell('A1').font = { bold: true, size: 14 };
            masterSheet.getCell('A1').alignment = { horizontal: 'center' };

            masterSheet.getCell('A2').value = 'List users';
            const masterHeaders = ['', 'License', 'Email', 'Devices', 'Note', 'Supporter'];
            masterSheet.getRow(2).values = masterHeaders;
            masterSheet.getRow(2).font = { bold: true };
            masterSheet.getRow(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } };

            users.forEach((user) => {
                const userDevices = devices.filter(d => d.assigned_to === user.id);
                const deviceNames = userDevices.map(d => d.device_name).join(', ');
                const licenses = userDevices.map(d => d.license).filter(Boolean).join(', ');

                masterSheet.addRow([
                    user.name,
                    licenses || 'Microsoft 365 Business Standard',
                    user.email,
                    deviceNames || '',
                    '', ''
                ]);
            });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=it_support_report_${Date.now()}.xlsx`);

            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            next(error);
        }
    };

    return {
        getStatistics,
        getSLACompliance,
        exportTicketLog,
        exportQA,
        exportMasterData,
        exportAll
    };
};
