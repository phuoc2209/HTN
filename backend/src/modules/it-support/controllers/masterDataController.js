const ExcelJS = require('exceljs');

module.exports = (models) => {
    const list = async (req, res, next) => {
        try {
            const users = await models.users.findAll({
                attributes: ['id', 'name', 'email', 'employee_code', 'phone', 'position', 'department_id'],
                include: [
                    { model: models.departments, as: 'department', attributes: ['name'], required: false }
                ],
                order: [['name', 'ASC']]
            });
            
            // Format response with license and supporter info
            const masterData = users.map(user => ({
                id: user.id,
                listUsers: user.name,
                email: user.email,
                employeeCode: user.employee_code,
                department: user.department?.name,
                position: user.position,
                license: 'Microsoft 365 Business Standard', // Default or from user profile
                devices: '', // Can be stored in user_documents or separate table
                note: '',
                supporter: '' // Can be stored in users table or separate table
            }));
            
            return res.json(masterData);
        } catch (e) {
            next(e);
        }
    };

    const getUserById = async (req, res, next) => {
        try {
            const { id } = req.params;
            const user = await models.users.findByPk(id, {
                attributes: ['id', 'name', 'email', 'employee_code', 'phone', 'position', 'department_id'],
                include: [
                    { model: models.departments, as: 'department', attributes: ['name'] }
                ]
            });
            if (!user) return res.status(404).json({ message: 'User not found in master data' });
            return res.json(user);
        } catch (e) {
            next(e);
        }
    };

    const update = async (req, res, next) => {
        try {
            const { id } = req.params;
            const [updated] = await models.users.update(req.body, { where: { id } });
            if (updated) {
                const user = await models.users.findByPk(id);
                return res.json(user);
            }
            return res.status(404).json({ message: 'User not found' });
        } catch (e) {
            next(e);
        }
    };

    const exportMasterData = async (req, res, next) => {
        try {
            const users = await models.users.findAll({
                attributes: ['id', 'name', 'email', 'employee_code', 'phone', 'position', 'department_id'],
                include: [
                    { model: models.departments, as: 'department', attributes: ['name'], required: false }
                ],
                order: [['name', 'ASC']]
            });

            // Create Excel workbook
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Master data');

            // Set header style
            const headerStyle = {
                fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF008080' } },
                font: { color: { argb: 'FFFFFFFF' }, bold: true },
                alignment: { vertical: 'middle', horizontal: 'center', wrapText: true },
                border: {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                }
            };

            // Title row
            worksheet.mergeCells('B2:F3');
            const titleCell = worksheet.getCell('B2');
            titleCell.value = 'MASTER DATA - DANH SÁCH NGƯỜI DÙNG';
            titleCell.font = { size: 16, bold: true };
            titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

            // Headers
            const headers = [
                'List users',
                'License',
                'Email',
                'Devices',
                'Note',
                'Supporter'
            ];

            const headerRow = worksheet.getRow(5);
            headers.forEach((header, index) => {
                const cell = headerRow.getCell(index + 1);
                cell.value = header;
                cell.style = headerStyle;
            });
            headerRow.height = 40;

            // Data rows
            users.forEach((user, index) => {
                const row = worksheet.getRow(6 + index);
                row.getCell(1).value = user.name;
                row.getCell(2).value = 'Microsoft 365 Business Standard';
                row.getCell(3).value = user.email;
                row.getCell(4).value = '';
                row.getCell(5).value = '';
                row.getCell(6).value = '';

                // Apply borders
                for (let i = 1; i <= 6; i++) {
                    row.getCell(i).border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    };
                }
            });

            // Auto-fit columns
            worksheet.columns.forEach((column, index) => {
                if (index === 0) column.width = 30; // List users
                else if (index === 1) column.width = 35; // License
                else if (index === 2) column.width = 30; // Email
                else if (index === 3) column.width = 25; // Devices
                else if (index === 4) column.width = 30; // Note
                else if (index === 5) column.width = 25; // Supporter
                else column.width = 15;
            });

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename="master_data_${new Date().toISOString().split('T')[0]}.xlsx"`);
            await workbook.xlsx.write(res);
            res.end();
        } catch (e) {
            console.error('Export master data error:', e);
            return res.status(500).json({ message: 'Export failed', error: e.message });
        }
    };

    return {
        list,
        getUserById,
        update,
        export: exportMasterData
    };
};














