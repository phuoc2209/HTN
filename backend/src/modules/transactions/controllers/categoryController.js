exports.list = async (req, res) => {
    try {
        const { categories } = req.models;
        const categoryList = await categories.findAll({
            order: [['type', 'ASC'], ['code', 'ASC']]
        });
        return res.json({ success: true, data: categoryList });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tải danh sách danh mục' });
    }
};

exports.create = async (req, res) => {
    try {
        const { categories } = req.models;
        const category = await categories.create(req.body);
        return res.json({ success: true, data: category });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tạo danh mục' });
    }
};

exports.update = async (req, res) => {
    try {
        const { categories } = req.models;
        await categories.update(req.body, { where: { id: req.params.id } });
        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi cập nhật danh mục' });
    }
};

exports.remove = async (req, res) => {
    try {
        const { categories } = req.models;
        await categories.destroy({ where: { id: req.params.id }, force: true });
        return res.json({ success: true });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi xoá danh mục' });
    }
};

exports.getById = async (req, res) => {
    try {
        const { categories } = req.models;
        const category = await categories.findByPk(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục' });
        }
        return res.json({ success: true, data: category });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tải danh mục' });
    }
};

exports.getByType = async (req, res) => {
    try {
        const { type } = req.params;
        const { categories } = req.models;
        const categoryList = await categories.findAll({
            where: { type },
            order: [['code', 'ASC']]
        });
        return res.json({ success: true, data: categoryList });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tải danh mục theo loại' });
    }
};










