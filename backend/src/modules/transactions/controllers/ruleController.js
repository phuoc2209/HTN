exports.list = async (req, res) => {
    try {
        console.log('🔍 Rules list API called');
        console.log('Models available:', Object.keys(req.models));

        const { rules } = req.models;
        console.log('Rules model:', rules);

        if (!rules) {
            console.error('❌ Rules model not found');
            return res.status(500).json({
                success: false,
                message: 'Rules model not found'
            });
        }

        console.log('✅ Rules model found, querying...');
        const rows = await rules.findAll({
            order: [['priority', 'ASC'], ['id', 'ASC']]
        });

        console.log(`✅ Found ${rows.length} rules`);
        return res.json({ success: true, data: rows });

    } catch (e) {
        console.error('❌ Error in rules.list:', e.message);
        console.error('Full error:', e);
        return res.status(500).json({
            success: false,
            message: 'Lỗi tải danh sách quy tắc: ' + e.message
        });
    }
};

exports.create = async (req, res) => {
    try {
        const { rules } = req.models;
        const row = await rules.create(req.body);
        return res.json({ success: true, data: row });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tạo quy tắc' });
    }
};

exports.update = async (req, res) => {
    try {
        const { rules } = req.models;
        await rules.update(req.body, { where: { id: req.params.id } });
        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi cập nhật quy tắc' });
    }
};

exports.remove = async (req, res) => {
    try {
        const { rules } = req.models;
        await rules.destroy({ where: { id: req.params.id }, force: true });
        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi xoá quy tắc' });
    }
};

exports.getById = async (req, res) => {
    try {
        const { rules } = req.models;
        const rule = await rules.findByPk(req.params.id);
        if (!rule) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy quy tắc' });
        }
        return res.json({ success: true, data: rule });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tải thông tin quy tắc' });
    }
};

exports.updatePriority = async (req, res) => {
    try {
        const { rules } = req.models;
        const { priority } = req.body;
        await rules.update({ priority }, { where: { id: req.params.id } });
        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi cập nhật độ ưu tiên' });
    }
};

exports.toggleStatus = async (req, res) => {
    try {
        const { rules } = req.models;
        const rule = await rules.findByPk(req.params.id);
        if (!rule) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy quy tắc' });
        }
        await rules.update({ is_active: !rule.is_active }, { where: { id: req.params.id } });
        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi cập nhật trạng thái' });
    }
};

exports.applyRules = async (req, res) => {
    const t = await req.db.transaction();
    try {
        const { rules, transactions, transaction_splits } = req.models;
        const activeRules = await rules.findAll({ where: { is_active: true }, order: [['priority', 'ASC']] });
        const items = await transactions.findAll({ where: { status: 'new' }, limit: 5000 });
        let affected = 0;
        for (const trx of items) {
            let matched = null;
            for (const r of activeRules) {
                const fieldValue = (trx[r.field_to_match] || '').toString();
                let ok = false;
                if (r.match_type === 'regex') {
                    try { ok = new RegExp(r.pattern_to_match, 'i').test(fieldValue); } catch { ok = false; }
                } else {
                    ok = fieldValue.toLowerCase().includes((r.pattern_to_match || '').toLowerCase());
                }
                if (ok) { matched = r; break; }
            }
            if (matched) {
                await transaction_splits.create({ transaction_id: trx.id, project_id: matched.assign_project_id || null, category_id: matched.assign_category_id || null, amount: null, note: 'Auto by rule' }, { transaction: t });
                await transactions.update({ status: 'classified' }, { where: { id: trx.id }, transaction: t });
                affected++;
            }
        }
        await t.commit();

        // Send notification about rule application
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.notifyRuleApplied(req.user.id, affected);

        return res.json({ success: true, affected });
    } catch (e) {
        await t.rollback();
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi áp dụng quy tắc' });
    }
};


