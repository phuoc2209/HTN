class TemplateService {
    constructor(models) {
        this.models = models;
    }

    async createACBStandardTemplate() {
        try {
            const { import_templates } = this.models;

            // Check if ACB standard template already exists
            const existingTemplate = await import_templates.findOne({
                where: {
                    bank_name: 'ACB',
                    name: 'ACB-HTN-Standard'
                }
            });

            if (existingTemplate) {
                return existingTemplate;
            }

            // ACB standard column mapping
            const columnMapping = {
                'Account ID': 'account_no',
                'Transaction Date': 'transaction_date',
                'Value Date': 'value_date',
                'Amount': 'amount',
                'Direction': 'direction',
                'Balance': 'balance',
                'Description': 'description',
                'Reference Number': 'ref_no',
                'Counterparty': 'counterparty',
                'Channel': 'channel',
                'Bank Fee': 'bank_fee',
                'Source File ID': 'source_file_id',
                'Status': 'status'
            };

            const template = await import_templates.create({
                name: 'ACB-HTN-Standard',
                description: 'Template chuẩn cho sao kê ACB - HTN',
                bank_name: 'ACB',
                file_type: 'excel',
                column_mapping: columnMapping,
                header_row: 1,
                data_start_row: 2,
                date_format: 'YYYY-MM-DD',
                amount_separator: '.',
                decimal_separator: '.',
                is_default: true,
                is_active: true,
                created_by: 1 // Assuming admin user has ID 1
            });

            return template;
        } catch (error) {
            console.error('Error creating ACB standard template:', error);
            throw error;
        }
    }

    async applyTemplate(fileBuffer, templateId) {
        try {
            const { import_templates } = req.models;

            const template = await import_templates.findByPk(templateId);
            if (!template) {
                throw new Error('Template không tồn tại');
            }

            // Parse file using template settings
            const xlsx = require('xlsx');
            const wb = xlsx.read(fileBuffer, { type: 'buffer' });
            const sheetName = wb.SheetNames[0];
            const ws = wb.Sheets[sheetName];

            // Get headers from specified row
            const headerRow = template.header_row - 1; // Convert to 0-based index
            const headerRange = xlsx.utils.decode_range(ws['!ref']);
            const headers = [];

            for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
                const cellAddress = xlsx.utils.encode_cell({ r: headerRow, c: col });
                const cell = ws[cellAddress];
                headers[col] = cell ? cell.v : '';
            }

            // Map headers to internal fields using template mapping
            const mappedHeaders = {};
            Object.entries(template.column_mapping).forEach(([excelHeader, internalField]) => {
                const excelIndex = headers.findIndex(h => h && h.toString().trim() === excelHeader);
                if (excelIndex !== -1) {
                    mappedHeaders[excelIndex] = internalField;
                }
            });

            // Parse data rows
            const dataRows = [];
            const dataStartRow = template.data_start_row - 1; // Convert to 0-based index

            for (let row = dataStartRow; row <= headerRange.e.r; row++) {
                const rowData = {};
                let hasData = false;

                Object.entries(mappedHeaders).forEach(([excelIndex, internalField]) => {
                    const cellAddress = xlsx.utils.encode_cell({ r: row, c: parseInt(excelIndex) });
                    const cell = ws[cellAddress];
                    let value = cell ? cell.v : null;

                    // Process value based on field type
                    if (value !== null) {
                        hasData = true;
                        value = this.processFieldValue(value, internalField, template);
                        rowData[internalField] = value;
                    }
                });

                if (hasData) {
                    dataRows.push(rowData);
                }
            }

            return {
                template,
                headers: mappedHeaders,
                data: dataRows,
                totalRows: dataRows.length
            };
        } catch (error) {
            console.error('Error applying template:', error);
            throw error;
        }
    }

    processFieldValue(value, fieldName, template) {
        if (value === null || value === undefined) {
            return null;
        }

        switch (fieldName) {
            case 'transaction_date':
            case 'value_date':
                return this.parseDate(value, template.date_format);

            case 'amount':
            case 'balance':
            case 'bank_fee':
                return this.parseAmount(value, template);

            case 'direction':
                return this.normalizeDirection(value);

            default:
                return value.toString().trim();
        }
    }

    parseDate(value, dateFormat) {
        if (!value) return null;

        try {
            let dateStr = value.toString().trim();

            // Handle different date formats
            if (dateFormat === 'DD/MM/YYYY') {
                const parts = dateStr.split('/');
                if (parts.length === 3) {
                    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
                }
            } else if (dateFormat === 'YYYY-MM-DD') {
                return dateStr;
            }

            // Fallback to Date parsing
            const date = new Date(dateStr);
            if (!isNaN(date)) {
                return date.toISOString().split('T')[0];
            }

            return null;
        } catch (error) {
            console.error('Error parsing date:', value, error);
            return null;
        }
    }

    parseAmount(value, template) {
        if (!value) return 0;

        try {
            let amountStr = value.toString().trim();

            // Remove currency symbols
            amountStr = amountStr.replace(/[^\d.,\-]/g, '');

            // Handle separators
            if (template.decimal_separator === ',' && template.amount_separator === '.') {
                // European format: 1.234.567,89
                amountStr = amountStr.replace(/\./g, '').replace(',', '.');
            } else if (template.decimal_separator === '.' && template.amount_separator === ',') {
                // US format: 1,234,567.89
                amountStr = amountStr.replace(/,/g, '');
            }

            const amount = parseFloat(amountStr);
            return isNaN(amount) ? 0 : amount;
        } catch (error) {
            console.error('Error parsing amount:', value, error);
            return 0;
        }
    }

    normalizeDirection(value) {
        if (!value) return 'income';

        const lowerValue = value.toString().toLowerCase().trim();

        if (lowerValue.includes('income') || lowerValue.includes('thu') || lowerValue.includes('+')) {
            return 'income';
        } else if (lowerValue.includes('expense') || lowerValue.includes('chi') || lowerValue.includes('-')) {
            return 'expense';
        }

        return 'income'; // Default fallback
    }

    async getAvailableBanks() {
        try {
            const { import_templates } = this.models;

            const banks = await import_templates.findAll({
                attributes: ['bank_name'],
                group: ['bank_name'],
                where: { is_active: true },
                order: [['bank_name', 'ASC']]
            });

            return banks.map(bank => bank.bank_name);
        } catch (error) {
            console.error('Error getting available banks:', error);
            throw error;
        }
    }

    async createTemplate(templateData) {
        try {
            const { import_templates } = this.models;
            const template = await import_templates.create(templateData);
            return template;
        } catch (error) {
            console.error('Error creating template:', error);
            throw error;
        }
    }

    async getTemplates() {
        try {
            const { import_templates } = this.models;
            const templates = await import_templates.findAll({
                where: { is_active: true },
                order: [['created_at', 'DESC']]
            });
            return templates;
        } catch (error) {
            console.error('Error getting templates:', error);
            throw error;
        }
    }

    async getTemplate(id) {
        try {
            const { import_templates } = this.models;
            const template = await import_templates.findByPk(id);
            return template;
        } catch (error) {
            console.error('Error getting template:', error);
            throw error;
        }
    }

    async updateTemplate(id, updateData) {
        try {
            const { import_templates } = this.models;
            const template = await import_templates.findByPk(id);
            if (!template) {
                return null;
            }

            await template.update(updateData);
            return template;
        } catch (error) {
            console.error('Error updating template:', error);
            throw error;
        }
    }

    async deleteTemplate(id) {
        try {
            const { import_templates } = this.models;
            const template = await import_templates.findByPk(id);
            if (!template) {
                return false;
            }

            await template.destroy();
            return true;
        } catch (error) {
            console.error('Error deleting template:', error);
            throw error;
        }
    }

    async getDefaultTemplate() {
        try {
            const { import_templates } = this.models;
            const template = await import_templates.findOne({
                where: { is_default: true, is_active: true }
            });
            return template;
        } catch (error) {
            console.error('Error getting default template:', error);
            throw error;
        }
    }

    async duplicateTemplate(id, newTemplateData) {
        try {
            const { import_templates } = this.models;
            const originalTemplate = await import_templates.findByPk(id);
            if (!originalTemplate) {
                return null;
            }

            const templateData = {
                name: newTemplateData.name || `${originalTemplate.name} (Copy)`,
                description: newTemplateData.description || originalTemplate.description,
                bank_name: originalTemplate.bank_name,
                file_type: originalTemplate.file_type,
                column_mapping: originalTemplate.column_mapping,
                header_row: originalTemplate.header_row,
                data_start_row: originalTemplate.data_start_row,
                date_format: originalTemplate.date_format,
                amount_separator: originalTemplate.amount_separator,
                decimal_separator: originalTemplate.decimal_separator,
                is_default: false,
                is_active: true,
                created_by: newTemplateData.created_by || originalTemplate.created_by
            };

            const newTemplate = await import_templates.create(templateData);
            return newTemplate;
        } catch (error) {
            console.error('Error duplicating template:', error);
            throw error;
        }
    }
}

module.exports = TemplateService;


