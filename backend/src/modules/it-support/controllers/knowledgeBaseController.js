const { Op } = require('sequelize');

module.exports = (models) => {
    const KnowledgeBase = models.KnowledgeBase || models.knowledge_base;
    const User = models.User || models.users;
    const Ticket = models.Ticket || models.tickets;

    // List articles
    const listArticles = async (req, res, next) => {
        try {
            const { category, status, search, page = 1, limit = 20 } = req.query;
            const where = {};

            if (category) where.category = category;
            if (status) where.status = status;

            if (search) {
                where[Op.or] = [
                    { title: { [Op.like]: `%${search}%` } },
                    { content: { [Op.like]: `%${search}%` } }
                ];
            }

            const offset = (page - 1) * limit;
            const { count, rows } = await KnowledgeBase.findAndCountAll({
                where,
                include: [
                    { model: User, as: 'author', attributes: ['id', 'name', 'email'] }
                ],
                order: [['created_at', 'DESC']],
                limit: parseInt(limit),
                offset
            });

            res.json({
                articles: rows,
                total: count,
                page: parseInt(page),
                totalPages: Math.ceil(count / limit)
            });
        } catch (error) {
            next(error);
        }
    };

    // Get article detail
    const getArticle = async (req, res, next) => {
        try {
            const { id } = req.params;

            const article = await KnowledgeBase.findByPk(id, {
                include: [
                    { model: User, as: 'author', attributes: ['id', 'name', 'email'] }
                ]
            });

            if (!article) {
                return res.status(404).json({ message: 'Bài viết không tồn tại' });
            }

            // Increment view count
            await article.increment('view_count');

            res.json(article);
        } catch (error) {
            next(error);
        }
    };

    // Create article
    const createArticle = async (req, res, next) => {
        try {
            const { title, content, solution_steps, category, tags } = req.body;

            const article = await KnowledgeBase.create({
                title,
                content,
                solution_steps,
                category,
                tags: tags || [],
                author_id: req.user.id,
                status: 'draft'
            });

            res.status(201).json(article);
        } catch (error) {
            next(error);
        }
    };

    // Update article
    const updateArticle = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { title, content, solution_steps, category, tags, status } = req.body;

            const article = await KnowledgeBase.findByPk(id);
            if (!article) {
                return res.status(404).json({ message: 'Bài viết không tồn tại' });
            }

            await article.update({
                title,
                content,
                solution_steps,
                category,
                tags,
                status,
                last_updated_by: req.user.id
            });

            if (status === 'published' && !article.published_at) {
                await article.update({ published_at: new Date() });
            }

            res.json(article);
        } catch (error) {
            next(error);
        }
    };

    // Delete article
    const deleteArticle = async (req, res, next) => {
        try {
            const { id } = req.params;

            const article = await KnowledgeBase.findByPk(id);
            if (!article) {
                return res.status(404).json({ message: 'Bài viết không tồn tại' });
            }

            await article.update({ status: 'archived' });
            res.json({ message: 'Bài viết đã được xóa' });
        } catch (error) {
            next(error);
        }
    };

    // Search articles
    const searchArticles = async (req, res, next) => {
        try {
            const { q } = req.query;

            if (!q) {
                return res.json([]);
            }

            const articles = await KnowledgeBase.findAll({
                where: {
                    status: 'published',
                    [Op.or]: [
                        { title: { [Op.like]: `%${q}%` } },
                        { content: { [Op.like]: `%${q}%` } },
                        { solution_steps: { [Op.like]: `%${q}%` } }
                    ]
                },
                attributes: ['id', 'title', 'category', 'view_count'],
                limit: 10,
                order: [['view_count', 'DESC']]
            });

            res.json(articles);
        } catch (error) {
            next(error);
        }
    };

    // Link article to ticket
    const linkToTicket = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { kb_article_id } = req.body;

            const ticket = await Ticket.findByPk(id);
            if (!ticket) {
                return res.status(404).json({ message: 'Ticket không tồn tại' });
            }

            const article = await KnowledgeBase.findByPk(kb_article_id);
            if (!article) {
                return res.status(404).json({ message: 'Bài viết không tồn tại' });
            }

            // Update related_ticket_ids in KB article
            const relatedTickets = article.related_ticket_ids || [];
            if (!relatedTickets.includes(id)) {
                relatedTickets.push(id);
                await article.update({ related_ticket_ids: relatedTickets });
            }

            res.json({ message: 'Đã liên kết ticket với bài viết KB' });
        } catch (error) {
            next(error);
        }
    };

    return {
        listArticles,
        getArticle,
        createArticle,
        updateArticle,
        deleteArticle,
        searchArticles,
        linkToTicket
    };
};
