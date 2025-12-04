const express = require('express');
require('dotenv').config();
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/database');

// Middleware
const { requireAuth } = require('./middlewares/authMiddleware');

// Transaction module routes
const importRoutes = require('./modules/transactions/routes/importRoutes');
const transactionRoutes = require('./modules/transactions/routes/transactionRoutes');
const reportRoutes = require('./modules/transactions/routes/reportRoutes');
const ruleRoutes = require('./modules/transactions/routes/ruleRoutes');
const attachmentRoutes = require('./modules/transactions/routes/attachmentRoutes');
const approvalRoutes = require('./modules/transactions/routes/approvalRoutes');
const authRoutes = require('./modules/transactions/routes/authRoutes');
const auditRoutes = require('./modules/transactions/routes/auditRoutes');
const projectRoutes = require('./modules/transactions/routes/projectRoutes');
const partnerRoutes = require('./modules/transactions/routes/partnerRoutes');
const userRoutes = require('./modules/transactions/routes/userRoutes');
const categoryRoutes = require('./modules/transactions/routes/categoryRoutes');
const templateRoutes = require('./modules/transactions/routes/templateRoutes');
const notificationRoutes = require('./modules/transactions/routes/notificationRoutes');
const departmentRoutes = require('./modules/transactions/routes/departmentRoutes');

// HRMS module
const hrmsRoutesFactory = require('./modules/hrms/routes/hrmsRoutes');

// IT Support module
const itSupportRoutesFactory = require('./modules/it-support/routes/itSupportRoutes');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://sale.htn-solutions.com',
        'https://sale.htn-solutions.com'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true
}));

// Initialize models once
const transactionModels = require('./modules/transactions/models/init-models')(sequelize);
const sharedModels = {
    users: transactionModels.users,
    departments: transactionModels.departments
};

const hrmsModels = require('./modules/hrms/models/init-models')(sequelize, sharedModels);
const itSupportModels = require('./modules/it-support/models/init-models')(sequelize, sharedModels);

const allModels = {
    ...transactionModels,
    ...hrmsModels,
    ...itSupportModels
};

// Controllers
const hrmsControllers = {
    employees: require('./modules/hrms/controllers/employeeController')(allModels),
    salary: require('./modules/hrms/controllers/salaryController')(allModels),
    rewards: require('./modules/hrms/controllers/rewardsController')(allModels),
    disciplinary: require('./modules/hrms/controllers/disciplinaryController')(allModels),
    training: require('./modules/hrms/controllers/trainingController')(allModels),
    holidays: require('./modules/hrms/controllers/holidayController')(allModels),
    timesheets: require('./modules/hrms/controllers/attendanceController')(allModels),
    shifts: require('./modules/hrms/controllers/shiftController')(allModels),
    leaves: require('./modules/hrms/controllers/leaveController')(allModels),
    payroll: require('./modules/hrms/controllers/payrollController')(allModels),
    compliance: require('./modules/hrms/controllers/complianceController')(allModels),
    contracts: require('./modules/hrms/controllers/contractController')(allModels),
    leaveEarly: require('./modules/hrms/controllers/leaveEarlyController')(allModels),
    insurance: require('./modules/hrms/controllers/insuranceController')(allModels),
    permissions: require('./modules/hrms/controllers/permissionController')(allModels),
    reports: require('./modules/hrms/controllers/reportController')(allModels)
};

const itSupportControllers = require('./modules/it-support/controllers')(allModels);

// Inject sequelize and models into each request
app.use((req, res, next) => {
    req.db = sequelize;
    req.models = allModels;
    next();
});

// Transaction routes (existing auth guards inside routes)
app.use('/api/import', importRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/rules', ruleRoutes);
app.use('/api/attachments', attachmentRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/departments', departmentRoutes);

// Unified HRMS routes
app.use('/api/hrms', requireAuth(), hrmsRoutesFactory(allModels, hrmsControllers));

// IT Support module routes
app.use('/api/it-support', requireAuth(), itSupportRoutesFactory(allModels, itSupportControllers));

// Static assets
app.use('/uploads', express.static(path.join(process.cwd(), 'backend', 'uploads')));

// Fallback error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra, vui lòng thử lại' });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});