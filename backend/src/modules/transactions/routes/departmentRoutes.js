const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../../../middlewares/authMiddleware');

// Get all departments
router.get('/', authenticateToken, async (req, res) => {
    try {
        console.log('🔍 GET /departments called');
        console.log('🔍 req.models:', req.models);

        const { departments } = req.models;

        if (!departments) {
            return res.status(500).json({
                success: false,
                message: 'Departments model not found'
            });
        }

        const depts = await departments.findAll({
            where: { is_active: true },
            include: [{
                model: req.models.users,
                as: 'manager',
                attributes: ['id', 'name', 'email']
            }],
            order: [['name', 'ASC']]
        });

        console.log('🔍 Found departments:', depts.length);

        res.status(200).json({
            success: true,
            data: depts
        });
    } catch (error) {
        console.error('🔍 Error fetching departments:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
