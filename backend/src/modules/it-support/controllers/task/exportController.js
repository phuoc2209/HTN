const { Op } = require('sequelize');
const ExcelJS = require('exceljs');

module.exports = (models) => {
    const exportToExcel = async (req, res, next) => {
        try {
            const { fromDate, toDate, status } = req.query;

            // Build where clause
            const whereClause = {};
            if (fromDate && toDate) {
                whereClause.createdDate = {
                    [Op.between]: [new Date(fromDate), new Date(toDate)]
                };
            }
            if (status) whereClause.status = status;

            // Fetch data
            const [tickets, knowledgeBase, users] = await Promise.all([
                models.tickets.findAll({
                    where: whereClause,
                    include: [
                        { model: models.users, as: 'owner', attributes: ['id', 'name', 'email'] },
                        { model: models.users, as: 'supporter', attributes: ['id', 'name'] },
                        { model: models.users, as: 'confirmer', attributes: ['id', 'name'] },
                        { model: models.ticket_categories, as: 'category' }
                    ],
                    order: [['createdDate', 'ASC']]
                }),
                models.knowledge_base.findAll({
                    where: { isActive: true },
                    order: [['usageCount', 'DESC'], ['id', 'ASC']]
                }),
                models.users.findAll({
                    where: { deletedAt: null },
                    attributes: ['id', 'name', 'email', 'licenseType', 'devices', 'assignedSupporterId'],
                    include: [
                        { model: models.users, as: 'assignedSupporter', attributes: ['name'], required: false }
                    ],
                    order: [['name', 'ASC']]
                })
            ]);

            const workbook = new ExcelJS.Workbook();

            // ========== SHEET 1: Ticket log ==========
            const ticketSheet = workbook.addWorksheet('Ticket log');

            // Title (D2:M3)
            ticketSheet.mergeCells('D2:M3');
            ticketSheet.getCell('D2').value = 'NHẬT KÝ QUẢN LÝ TICKET (TICKET LOGS)';
            ticketSheet.getCell('D2').font = { size: 16, bold: true, color: { argb: 'FF800080' } };
            ticketSheet.getCell('D2').alignment = { horizontal: 'center', vertical: 'middle' };

            // Subtitle (D4:M4)
            ticketSheet.mergeCells('D4:M4');
            ticketSheet.getCell('D4').value = 'Triển khai hỗ trợ dịch vụ CNTT cho Điện gió Trà Vinh';
            ticketSheet.getCell('D4').font = { size: 12 };
            ticketSheet.getCell('D4').alignment = { horizontal: 'center', vertical: 'middle' };

            // Project (D5:M5)
            ticketSheet.mergeCells('D5:M5');
            ticketSheet.getCell('D5').value = 'PROJECT: Deployment of IT Support Services for Tra Vinh Wind Power';
            ticketSheet.getCell('D5').font = { size: 10, italic: true };
            ticketSheet.getCell('D5').alignment = { horizontal: 'center' };

            // Headers (row 8)
            const headers = [
                'ID', 'Tình trạng / Status', 'Phân loại / Classify',
                'Mức độ ưu tiên / Priority level', 'Nội dung / Ticket content',
                'Mô tả sự cố yêu cầu hỗ trợ chi tiết (nếu có) / Describe the problem/detailed support request',
                'Người thông báo / Ticket owner', 'Ngày thông báo / Ticket creation date',
                'Người giải quyết / Supporter', 'Ngày dự kiến giải quyết xong / Expected date to resolve the ticket',
                'Ngày giải quyết / Ticket completion date', 'Người nghiệm thu / Confirmer',
                'Giải pháp & Cơ sở lý luận / Solution & Implementation Approach',
                'Bình luận/ ý kiến của Điện gió Trà Vinh / Comments/ Opinions on TWPC'
            ];

            const headerRow = ticketSheet.getRow(8);
            headers.forEach((header, index) => {
                const cell = headerRow.getCell(index + 1);
                cell.value = header;
                cell.style = {
                    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF008080' } },
                    font: { color: { argb: 'FFFFFFFF' }, bold: true },
                    alignment: { vertical: 'middle', horizontal: 'center', wrapText: true },
                    border: {
                        top: { style: 'thin' }, left: { style: 'thin' },
                        bottom: { style: 'thin' }, right: { style: 'thin' }
                    }
                };
            });
            headerRow.height = 40;

            // Data mapping
            const statusMap = {
                'completed': 'Hoàn thành/ Completed',
                'in_progress': 'Đang xử lý/ In Progress',
                'pending': 'Chờ xử lý/ Pending',
                'closed': 'Đóng/ Closed',
                'new': 'Mới/ New',
                'assigned': 'Đã phân công/ Assigned',
                'cancelled': 'Hủy/ Cancelled'
            };

            const classifyMap = {
                'request_it': 'Yêu cầu hỗ trợ/ Request IT',
                'deployment': 'Triển khai/ Deployment',
                'incident': 'Lỗi phát sinh/ Incident',
                'maintenance': 'Bảo trì/ Maintenance'
            };

            const priorityMap = {
                'urgent': 'Khẩn cấp/ Urgent',
                'high': 'Cao/ High',
                'normal': 'Trung bình/ Normal',
                'low': 'Thấp/ Low'
            };

            // Data rows
            tickets.forEach((ticket, index) => {
                const row = ticketSheet.getRow(9 + index);
                row.getCell(1).value = index + 1;
                row.getCell(2).value = statusMap[ticket.status] || ticket.status;
                row.getCell(3).value = classifyMap[ticket.classify] || ticket.classify;
                row.getCell(4).value = priorityMap[ticket.priority] || ticket.priority;
                row.getCell(5).value = ticket.title;
                row.getCell(6).value = ticket.description || '';
                row.getCell(7).value = ticket.owner?.name || '';
                row.getCell(8).value = ticket.createdDate ?
                    new Date(ticket.createdDate).toLocaleDateString('vi-VN') : '';
                row.getCell(9).value = ticket.supporter?.name || '';
                row.getCell(10).value = ticket.expectedCompletionDate ?
                    new Date(ticket.expectedCompletionDate).toLocaleDateString('vi-VN') : '';
                row.getCell(11).value = ticket.actualCompletionDate ?
                    new Date(ticket.actualCompletionDate).toLocaleDateString('vi-VN') : '';
                row.getCell(12).value = ticket.confirmer?.name || ticket.owner?.name || '';
                row.getCell(13).value = ticket.solutionText || '';
                row.getCell(14).value = ticket.customerComment || '';

                // Borders
                for (let i = 1; i <= 14; i++) {
                    row.getCell(i).border = {
                        top: { style: 'thin' }, left: { style: 'thin' },
                        bottom: { style: 'thin' }, right: { style: 'thin' }
                    };
                }
            });

            // Column widths
            ticketSheet.columns = [
                { width: 8 }, { width: 20 }, { width: 30 }, { width: 20 },
                { width: 40 }, { width: 50 }, { width: 25 }, { width: 20 },
                { width: 25 }, { width: 20 }, { width: 20 }, { width: 25 },
                { width: 50 }, { width: 50 }
            ];

            // ========== SHEET 2: Q&A ==========
            const qaSheet = workbook.addWorksheet('Q&A');

            qaSheet.mergeCells('B2:D3');
            qaSheet.getCell('B2').value = 'HỎI & ĐÁP (Questions & Answers)';
            qaSheet.getCell('B2').font = { size: 16, bold: true, color: { argb: 'FF800080' } };
            qaSheet.getCell('B2').alignment = { horizontal: 'center', vertical: 'middle' };

            qaSheet.mergeCells('B4:D4');
            qaSheet.getCell('B4').value = 'Triển khai hỗ trợ dịch vụ CNTT cho Điện gió Trà Vinh';
            qaSheet.getCell('B4').font = { size: 12 };
            qaSheet.getCell('B4').alignment = { horizontal: 'center' };

            qaSheet.mergeCells('B5:D5');
            qaSheet.getCell('B5').value = 'PROJECT: Deployment of IT Support Services for Tra Vinh Wind Power';
            qaSheet.getCell('B5').font = { size: 10, italic: true };
            qaSheet.getCell('B5').alignment = { horizontal: 'center' };

            const qaHeaders = [
                'STT / ID', 'Câu hỏi / Questions',
                'Hướng dẫn giải quyết chi tiết / Detailed Solution & Resources',
                'Tham khảo thêm các link sau với các Tình huống tương tự / Additional Opinions on TWPC'
            ];

            const qaHeaderRow = qaSheet.getRow(8);
            qaHeaders.forEach((header, index) => {
                const cell = qaHeaderRow.getCell(index + 1);
                cell.value = header;
                cell.style = {
                    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF008080' } },
                    font: { color: { argb: 'FFFFFFFF' }, bold: true },
                    alignment: { vertical: 'middle', horizontal: 'center', wrapText: true },
                    border: {
                        top: { style: 'thin' }, left: { style: 'thin' },
                        bottom: { style: 'thin' }, right: { style: 'thin' }
                    }
                };
            });
            qaHeaderRow.height = 40;

            knowledgeBase.forEach((qa, index) => {
                const row = qaSheet.getRow(9 + index);
                row.getCell(1).value = index + 1;
                row.getCell(2).value = qa.question;
                row.getCell(3).value = qa.answer;
                row.getCell(4).value = Array.isArray(qa.referenceLinks) ?
                    qa.referenceLinks.join('\n') : '';

                for (let i = 1; i <= 4; i++) {
                    row.getCell(i).border = {
                        top: { style: 'thin' }, left: { style: 'thin' },
                        bottom: { style: 'thin' }, right: { style: 'thin' }
                    };
                    row.getCell(i).alignment = { wrapText: true, vertical: 'top' };
                }
            });

            qaSheet.columns = [
                { width: 10 }, { width: 50 }, { width: 60 }, { width: 60 }
            ];

            // ========== SHEET 3: Master data ==========
            const masterSheet = workbook.addWorksheet('Master data');

            masterSheet.mergeCells('C2:D2');
            masterSheet.getCell('C2').value = 'MASTER LIST';
            masterSheet.getCell('C2').font = { size: 14, bold: true };
            masterSheet.getCell('C2').alignment = { horizontal: 'center' };

            const masterHeaders = [
                'List users', 'License', 'Email', 'Devices', 'Note', 'Supporter', 'Nguyễn Tôn'
            ];

            const masterHeaderRow = masterSheet.getRow(3);
            masterHeaders.forEach((header, index) => {
                const cell = masterHeaderRow.getCell(index + 1);
                cell.value = header;
                cell.style = {
                    fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } },
                    font: { bold: true },
                    alignment: { horizontal: 'center' },
                    border: {
                        top: { style: 'thin' }, left: { style: 'thin' },
                        bottom: { style: 'thin' }, right: { style: 'thin' }
                    }
                };
            });

            users.forEach((user, index) => {
                const row = masterSheet.getRow(4 + index);
                row.getCell(1).value = user.name;
                row.getCell(2).value = user.licenseType || 'Microsoft 365 Business Standard';
                row.getCell(3).value = user.email;
                row.getCell(4).value = user.devices ? JSON.stringify(user.devices) : '';
                row.getCell(5).value = '';
                row.getCell(6).value = user.assignedSupporter?.name || '';
                row.getCell(7).value = '';

                for (let i = 1; i <= 7; i++) {
                    row.getCell(i).border = {
                        top: { style: 'thin' }, left: { style: 'thin' },
                        bottom: { style: 'thin' }, right: { style: 'thin' }
                    };
                }
            });

            masterSheet.columns = [
                { width: 30 }, { width: 35 }, { width: 35 }, { width: 15 },
                { width: 15 }, { width: 20 }, { width: 15 }
            ];

            // Send file
            res.setHeader(
                'Content-Type',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            );
            res.setHeader(
                'Content-Disposition',
                `attachment; filename="IT_Support_Report_${new Date().toISOString().split('T')[0]}.xlsx"`
            );

            await workbook.xlsx.write(res);
            res.end();

        } catch (error) {
            console.error('Export error:', error);
            return res.status(500).json({ message: 'Export failed', error: error.message });
        }
    };

    return { exportToExcel };
};
