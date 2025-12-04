const TemplateService = require('../services/templateService');

exports.createTemplate = async (req, res) => {
    try {
        const templateService = new TemplateService(req.models);
        const template = await templateService.createTemplate(req.body);
        return res.json({ success: true, data: template });
    } catch (e) {
        console.error('Error creating template:', e);
        return res.status(500).json({ success: false, message: 'Lỗi tạo template: ' + e.message });
    }
};

exports.getTemplates = async (req, res) => {
    try {
        const templateService = new TemplateService(req.models);
        const templates = await templateService.getTemplates();
        return res.json({ success: true, data: templates });
    } catch (e) {
        console.error('Error getting templates:', e);
        return res.status(500).json({ success: false, message: 'Lỗi tải danh sách template: ' + e.message });
    }
};

exports.getTemplate = async (req, res) => {
    try {
        const templateService = new TemplateService(req.models);
        const template = await templateService.getTemplate(req.params.id);
        if (!template) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy template' });
        }
        return res.json({ success: true, data: template });
    } catch (e) {
        console.error('Error getting template:', e);
        return res.status(500).json({ success: false, message: 'Lỗi tải template: ' + e.message });
    }
};

exports.updateTemplate = async (req, res) => {
    try {
        const templateService = new TemplateService(req.models);
        const template = await templateService.updateTemplate(req.params.id, req.body);
        if (!template) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy template' });
        }
        return res.json({ success: true, data: template });
    } catch (e) {
        console.error('Error updating template:', e);
        return res.status(500).json({ success: false, message: 'Lỗi cập nhật template: ' + e.message });
    }
};

exports.deleteTemplate = async (req, res) => {
    try {
        const templateService = new TemplateService(req.models);
        const deleted = await templateService.deleteTemplate(req.params.id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy template' });
        }
        return res.json({ success: true, message: 'Xóa template thành công' });
    } catch (e) {
        console.error('Error deleting template:', e);
        return res.status(500).json({ success: false, message: 'Lỗi xóa template: ' + e.message });
    }
};

exports.getDefaultTemplate = async (req, res) => {
    try {
        const templateService = new TemplateService(req.models);
        const template = await templateService.getDefaultTemplate();
        return res.json({ success: true, data: template });
    } catch (e) {
        console.error('Error getting default template:', e);
        return res.status(500).json({ success: false, message: 'Lỗi tải template mặc định: ' + e.message });
    }
};

exports.duplicateTemplate = async (req, res) => {
    try {
        const templateService = new TemplateService(req.models);
        const template = await templateService.duplicateTemplate(req.params.id, req.body);
        if (!template) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy template để sao chép' });
        }
        return res.json({ success: true, data: template });
    } catch (e) {
        console.error('Error duplicating template:', e);
        return res.status(500).json({ success: false, message: 'Lỗi sao chép template: ' + e.message });
    }
};