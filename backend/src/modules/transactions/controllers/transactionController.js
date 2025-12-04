const { Op } = require('sequelize');
const { auditTransaction } = require('../../../middlewares/auditMiddleware');

exports.test = async (req, res) => {
    try {
        console.log('Testing database schema...');

        // Test simple query without any joins
        const [results] = await req.db.query('SELECT COUNT(*) as count FROM transactions');
        console.log('✅ Count query successful:', results[0]);

        // Test if counterpart_account column exists
        const [columns] = await req.db.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = 'htn_cashflow' 
            AND TABLE_NAME = 'transactions' 
            AND COLUMN_NAME = 'counterpart_account'
        `);

        if (columns.length === 0) {
            console.log('❌ Column counterpart_account does not exist');
            return res.status(500).json({
                success: false,
                message: 'Column counterpart_account does not exist in database',
                suggestion: 'Run: ALTER TABLE transactions ADD COLUMN counterpart_account VARCHAR(100) DEFAULT NULL AFTER counterparty'
            });
        }

        console.log('✅ Column counterpart_account exists');

        // Test simple select
        const [transactions] = await req.db.query('SELECT id, ref_no, amount FROM transactions LIMIT 5');
        console.log('✅ Select query successful:', transactions.length, 'rows');

        return res.json({
            success: true,
            message: 'Database schema test passed',
            count: results[0].count,
            sample_transactions: transactions
        });
    } catch (e) {
        console.error('Database test error:', e);
        return res.status(500).json({
            success: false,
            message: 'Database test failed: ' + e.message,
            error: e.message
        });
    }
};

exports.list = async (req, res) => {
    try {
        console.log('Starting transactions.list...');
        console.log('Models available:', Object.keys(req.models));

        const { transactions } = req.models;

        // Simple test query first
        const count = await transactions.count();
        console.log('Total transactions count:', count);

        if (count === 0) {
            return res.json({ success: true, data: [], message: 'No transactions found' });
        }

        let where = {};
        let include = [];

        if (req.query.status) where.status = req.query.status;

        // Search functionality
        if (req.query.search) {
            const searchTerm = req.query.search.trim();
            console.log('Search term:', searchTerm);
            where[Op.or] = [
                { ref_no: { [Op.like]: `%${searchTerm}%` } },
                { description: { [Op.like]: `%${searchTerm}%` } },
                { counterparty: { [Op.like]: `%${searchTerm}%` } },
                { counterpart_account: { [Op.like]: `%${searchTerm}%` } }
            ];
            console.log('Search where clause:', where[Op.or]);
        }

        // Date filters
        if (req.query.start_date) {
            where.value_date = { [Op.gte]: new Date(req.query.start_date) };
        }
        if (req.query.end_date) {
            where.value_date = {
                ...where.value_date,
                [Op.lte]: new Date(req.query.end_date)
            };
        }

        // Filter by project_id
        if (req.query.project_id) {
            const projectId = parseInt(req.query.project_id);
            console.log('Filtering by project_id:', projectId);

            // First, let's check if there are any transaction_splits for this project
            const splitCount = await req.models.transaction_splits.count({
                where: { project_id: projectId }
            });
            console.log(`Found ${splitCount} transaction_splits for project_id: ${projectId}`);

            if (splitCount > 0) {
                include.push({
                    model: req.models.transaction_splits,
                    as: 'transaction_splits',
                    where: { project_id: projectId },
                    required: true,
                    attributes: ['id', 'project_id', 'category_id', 'amount', 'note'] // Include some split data for debugging
                });
            } else {
                console.log('No transaction_splits found for this project, returning empty result');
                return res.json({ success: true, data: [], message: 'No transactions assigned to this project' });
            }
        }

        console.log('Query params:', req.query);
        console.log('Where clause:', where);
        console.log('Include clause:', include);

        try {
            const page = parseInt(req.query.page) || 1;
            const limit = Math.min(Number(req.query.limit) || 20, 100);
            const offset = (page - 1) * limit;

            // Query đơn giản trước, sắp xếp ở frontend
            const { count, rows } = await req.models.transactions.findAndCountAll({
                where,
                include: include.length > 0 ? include : undefined,
                order: [
                    ['value_date', 'DESC'],
                    ['id', 'DESC']
                ],
                limit,
                offset,
                raw: false
            });

            const totalPages = Math.ceil(count / limit);

            console.log(`Found ${rows.length} transactions (page ${page}/${totalPages})`);
            console.log('Sample transaction data:', rows.length > 0 ? rows[0] : 'No data');

            return res.json({
                success: true,
                data: rows,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalItems: count,
                    itemsPerPage: limit
                }
            });
        } catch (queryError) {
            console.error('Sequelize query error:', queryError);
            console.error('Query error details:', queryError.message);
            console.error('Query error stack:', queryError.stack);
            return res.status(500).json({
                success: false,
                message: 'Lỗi truy vấn database: ' + queryError.message
            });
        }
    } catch (e) {
        console.error('Error in transactions.list:', e);
        console.error('Error stack:', e.stack);
        return res.status(500).json({ success: false, message: 'Lỗi tải danh sách giao dịch: ' + e.message });
    }
};

exports.assignBulk = async (req, res) => {
    const { transaction_splits, transactions } = req.models;
    const t = await req.db.transaction();

    // Log audit trail
    const AuditService = require('../services/auditService');
    const auditService = new AuditService(req.models);

    try {
        const { ids, project_id, category_id } = req.body;
        console.log('Assign request body:', req.body);

        if (!Array.isArray(ids) || ids.length === 0) {
            await t.rollback();
            return res.status(400).json({ success: false, message: 'Thiếu danh sách giao dịch' });
        }

        // Parse project_id and category_id to integers
        const parsedProjectId = project_id ? parseInt(project_id) : null;
        const parsedCategoryId = category_id ? parseInt(category_id) : null;

        console.log('Parsed project_id:', parsedProjectId, 'category_id:', parsedCategoryId);

        for (const id of ids) {
            // Get the transaction to get its amount
            const transaction = await transactions.findByPk(id, { transaction: t });
            if (!transaction) {
                console.log(`Transaction ${id} not found, skipping...`);
                continue;
            }

            // Check if transaction already has splits
            const existingSplits = await transaction_splits.findAll({
                where: { transaction_id: id },
                transaction: t
            });

            if (existingSplits.length > 0) {
                // Update existing split or create new one if project_id is different
                const existingSplit = existingSplits.find(s => s.project_id === parsedProjectId);
                if (existingSplit) {
                    await transaction_splits.update(
                        { category_id: parsedCategoryId, note: 'Updated assignment' },
                        { where: { id: existingSplit.id }, transaction: t }
                    );
                } else {
                    await transaction_splits.create({
                        transaction_id: id,
                        project_id: parsedProjectId,
                        category_id: parsedCategoryId,
                        amount: transaction.amount,
                        note: 'Assigned'
                    }, { transaction: t });
                }
            } else {
                // Create new split
                await transaction_splits.create({
                    transaction_id: id,
                    project_id: parsedProjectId,
                    category_id: parsedCategoryId,
                    amount: transaction.amount,
                    note: 'Assigned'
                }, { transaction: t });
            }

            // Update transaction status to assigned
            await transactions.update(
                { status: 'assigned' },
                { where: { id }, transaction: t }
            );
        }

        await t.commit();

        // Log audit trail
        await auditService.logAction(req, 'ASSIGN', 'transactions', ids.join(','), null, {
            ids: ids,
            project_id: parsedProjectId,
            category_id: parsedCategoryId
        });

        // Send notification about bulk assignment
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.createNotification(
            req.user.id,
            'success',
            'Gán giao dịch hàng loạt',
            `Đã gán ${ids.length} giao dịch vào dự án/category`,
            {
                affected_count: ids.length,
                project_id: parsedProjectId,
                category_id: parsedCategoryId,
                transaction_ids: ids
            }
        );

        return res.json({ success: true, updated: ids.length });
    } catch (e) {
        await t.rollback();
        console.error('Error in assignBulk:', e);
        return res.status(500).json({ success: false, message: 'Lỗi gán dự án: ' + e.message });
    }
};


exports.reconcile = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { transactions } = req.models;
        await transactions.update({ status: 'reconciled' }, { where: { id } });
        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi đối soát' });
    }
};

exports.lockPeriod = async (req, res) => {
    try {
        const { from, to } = req.body; // YYYY-MM-DD
        const { transactions } = req.models;
        await transactions.update({ status: 'locked' }, { where: { value_date: { [require('sequelize').Op.between]: [from, to] } } });
        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi khoá kỳ' });
    }
};

// XÓA GIAO DỊCH – PHIÊN BẢN SIÊU ỔN ĐỊNH (không crash vì audit)
exports.destroy = async (req, res) => {
    const t = await req.db.transaction();

    try {
        const id = Number(req.params.id);
        if (!id || isNaN(id)) {
            await t.rollback();
            return res.status(400).json({ success: false, message: 'ID giao dịch không hợp lệ' });
        }

        const { transactions, transaction_splits } = req.models;

        // 1. Xóa các split trước
        await transaction_splits.destroy({
            where: { transaction_id: id },
            transaction: t
        });

        // 2. Xóa transaction chính
        const deleted = await transactions.destroy({
            where: { id },
            transaction: t
        });

        if (!deleted) {
            await t.rollback();
            return res.status(404).json({ success: false, message: 'Không tìm thấy giao dịch để xóa' });
        }

        await t.commit();

        // ==================== GHI AUDIT LOG – AN TOÀN 100% ====================
        // Dùng dynamic require + try-catch riêng để không làm crash cả hàm
        try {
            const auditPath = '../../../services/auditService'; // điều chỉnh nếu cần
            const AuditService = require(auditPath);
            const auditService = new AuditService(req.models);
            
            await auditService.logAction(
                req,
                'DELETE',
                'transactions',
                id,
                null,
                { deleted_transaction_id: id }
            );
        } catch (auditErr) {
            // Không được để audit lỗi làm hỏng việc xóa!
            console.warn('⚠️ Audit log failed (không ảnh hưởng đến xóa):', auditErr.message);
        }
        // =====================================================================

        return res.json({ 
            success: true, 
            message: 'Đã xóa giao dịch thành công',
            deleted_id: id 
        });

    } catch (e) {
        await t.rollback();
        console.error('Error in transaction.destroy:', e);
        return res.status(500).json({
            success: false,
            message: 'Lỗi xóa giao dịch: ' + e.message,
            // Chỉ để lại ở dev, production thì bỏ stack
            // stack: process.env.NODE_ENV === 'development' ? e.stack : undefined
        });
    }
};

