const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        const uploadDir = path.join(process.cwd(), 'backend', 'uploads', 'attachments');

        try {
            await fs.mkdir(uploadDir, { recursive: true });
            cb(null, uploadDir);
        } catch (error) {
            cb(error);
        }
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = uuidv4();
        const ext = path.extname(file.originalname);
        const filename = `${uniqueSuffix}${ext}`;
        cb(null, filename);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        // Allow common document and image formats
        const allowedTypes = [
            'application/pdf',
            'image/jpeg',
            'image/jpg',
            'image/png',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Loại file không được hỗ trợ'), false);
        }
    }
});

exports.uploadMiddleware = upload;

exports.uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Không có file được upload'
            });
        }

        const { attachments } = req.models;
        const {
            transaction_id,
            project_id,
            file_type,
            description
        } = req.body;

        // Validate required fields
        if (!transaction_id && !project_id) {
            // Delete uploaded file
            await fs.unlink(req.file.path);
            return res.status(400).json({
                success: false,
                message: 'Phải chỉ định transaction_id hoặc project_id'
            });
        }

        // Create attachment record
        const attachment = await attachments.create({
            filename: req.file.filename,
            original_name: req.file.originalname,
            file_path: req.file.path,
            file_size: req.file.size,
            mime_type: req.file.mimetype,
            file_type: file_type || 'document',
            description: description || null,
            transaction_id: transaction_id ? parseInt(transaction_id) : null,
            project_id: project_id ? parseInt(project_id) : null,
            uploaded_by: req.user.id,
            is_public: false
        });

        return res.json({
            success: true,
            data: attachment,
            message: 'Upload file thành công'
        });

    } catch (error) {
        console.error('Upload error:', error);

        // Clean up uploaded file if database operation fails
        if (req.file) {
            try {
                await fs.unlink(req.file.path);
            } catch (unlinkError) {
                console.error('Error cleaning up file:', unlinkError);
            }
        }

        return res.status(500).json({
            success: false,
            message: 'Lỗi upload file: ' + error.message
        });
    }
};

exports.getAttachments = async (req, res) => {
    try {
        const { attachments } = req.models;
        const { transaction_id, project_id } = req.query;

        let where = {};

        if (transaction_id) {
            where.transaction_id = parseInt(transaction_id);
        }

        if (project_id) {
            where.project_id = parseInt(project_id);
        }

        // Partner role can only see public attachments or their own
        if (req.user.role === 'partner') {
            where[req.models.sequelize.Op.or] = [
                { is_public: true },
                { uploaded_by: req.user.id }
            ];
        }

        const attachmentList = await attachments.findAll({
            where,
            include: [{
                model: req.models.users,
                as: 'uploader',
                attributes: ['id', 'name', 'email']
            }],
            order: [['created_at', 'DESC']]
        });

        return res.json({
            success: true,
            data: attachmentList
        });

    } catch (error) {
        console.error('Get attachments error:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi lấy danh sách file đính kèm'
        });
    }
};

exports.downloadFile = async (req, res) => {
    try {
        const { attachments } = req.models;
        const { id } = req.params;

        const attachment = await attachments.findByPk(id, {
            include: [{
                model: req.models.users,
                as: 'uploader',
                attributes: ['id', 'name']
            }]
        });

        if (!attachment) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy file'
            });
        }

        // Check permissions
        if (req.user.role === 'partner' && !attachment.is_public && attachment.uploaded_by !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Không có quyền truy cập file này'
            });
        }

        // Check if file exists
        try {
            await fs.access(attachment.file_path);
        } catch (error) {
            return res.status(404).json({
                success: false,
                message: 'File không tồn tại trên server'
            });
        }

        // Set appropriate headers
        res.setHeader('Content-Type', attachment.mime_type);
        res.setHeader('Content-Disposition', `attachment; filename="${attachment.original_name}"`);
        res.setHeader('Content-Length', attachment.file_size);

        // Stream the file
        const fileStream = require('fs').createReadStream(attachment.file_path);
        fileStream.pipe(res);

    } catch (error) {
        console.error('Download error:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi tải file'
        });
    }
};

exports.deleteAttachment = async (req, res) => {
    try {
        const { attachments } = req.models;
        const { id } = req.params;

        const attachment = await attachments.findByPk(id);

        if (!attachment) {
            return res.status(404).json({
                success: false,
                message: 'Không tìm thấy file'
            });
        }

        // Check permissions
        if (req.user.role !== 'admin' && attachment.uploaded_by !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Không có quyền xóa file này'
            });
        }

        // Delete file from filesystem
        try {
            await fs.unlink(attachment.file_path);
        } catch (error) {
            console.error('Error deleting file from filesystem:', error);
        }

        // Delete record from database
        await attachment.destroy();

        return res.json({
            success: true,
            message: 'Xóa file thành công'
        });

    } catch (error) {
        console.error('Delete attachment error:', error);
        return res.status(500).json({
            success: false,
            message: 'Lỗi xóa file'
        });
    }
};