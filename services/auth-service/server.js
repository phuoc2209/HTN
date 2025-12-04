const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const sequelize = require('./config/database');
const { errorHandler } = require('../shared/utils/errorHandler');
const logger = require('../shared/utils/logger');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:3000',
        'http://127.0.0.1:3000'
    ],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Initialize models
const transactionModels = require('../shared/models/transactions/init-models')(sequelize);
const allModels = {
    ...transactionModels
};

// Controllers
const authController = require('./controllers/authController')(allModels);

// Routes
app.use('/api/auth', require('./routes/authRoutes')(allModels, authController));

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        service: 'auth-service',
        timestamp: new Date().toISOString() 
    });
});

// Error handler
app.use(errorHandler);

// Start server
sequelize.authenticate()
    .then(() => {
        logger.info('Database connection established');
        app.listen(PORT, () => {
            logger.info(`Auth Service running on port ${PORT}`);
        });
    })
    .catch(err => {
        logger.error('Unable to connect to database:', err);
        process.exit(1);
    });










