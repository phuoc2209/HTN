const { DataTypes } = require('sequelize');

const initModels = (sequelize, sharedModels = {}) => {
    // Load all HRMS models
    const AttendanceRecord = require('./attendance_records')(sequelize, DataTypes);
    const AttendanceSetting = require('./attendance_settings')(sequelize, DataTypes);
    const AttendanceAdjustmentRequest = require('./attendance_adjustment_requests')(sequelize, DataTypes);
    const ComplianceViolation = require('./compliance_violations')(sequelize, DataTypes);
    const DisciplinaryAction = require('./disciplinary_actions')(sequelize, DataTypes);
    const EmployeeChangeLog = require('./employee_change_logs')(sequelize, DataTypes);
    const EmploymentContract = require('./employment_contracts')(sequelize, DataTypes);
    const Holiday = require('./holidays')(sequelize, DataTypes);
    const HrPermission = require('./hr_permissions')(sequelize, DataTypes);
    const LeaveRequest = require('./leave_requests')(sequelize, DataTypes);
    const LeaveType = require('./leave_types')(sequelize, DataTypes);
    const LeaveBalance = require('./leave_balances')(sequelize, DataTypes);
    const PayrollRecord = require('./payroll_records')(sequelize, DataTypes);
    const PayrollComponent = require('./payroll_components')(sequelize, DataTypes);
    const EmployeePayrollComponent = require('./employee_payroll_components')(sequelize, DataTypes);
    const PerformanceReview = require('./performance_reviews')(sequelize, DataTypes);
    const RewardRecognition = require('./rewards_recognitions')(sequelize, DataTypes);
    const SalaryAdjustment = require('./salary_adjustments')(sequelize, DataTypes);
    const Shift = require('./shifts')(sequelize, DataTypes);
    const SocialInsuranceRecord = require('./social_insurance_records')(sequelize, DataTypes);
    const TrainingEnrollment = require('./training_enrollments')(sequelize, DataTypes);
    const TrainingProgram = require('./training_programs')(sequelize, DataTypes);
    const UserDocument = require('./user_documents')(sequelize, DataTypes);
    const LeaveEarlyRequest = require('./leave_early_requests')(sequelize, DataTypes);

    // Combine all models
    const allModels = {
        // PascalCase names
        AttendanceRecord,
        AttendanceSetting,
        AttendanceAdjustmentRequest,
        ComplianceViolation,
        DisciplinaryAction,
        EmployeeChangeLog,
        EmploymentContract,
        Holiday,
        HrPermission,
        LeaveRequest,
        LeaveType,
        PayrollRecord,
        PerformanceReview,
        RewardRecognition,
        SalaryAdjustment,
        Shift,
        SocialInsuranceRecord,
        TrainingEnrollment,
        TrainingProgram,
        UserDocument,
        LeaveEarlyRequest,

        // snake_case names (for backward compatibility)
        attendance_records: AttendanceRecord,
        attendance_settings: AttendanceSetting,
        attendance_adjustment_requests: AttendanceAdjustmentRequest,
        compliance_violations: ComplianceViolation,
        disciplinary_actions: DisciplinaryAction,
        employee_change_logs: EmployeeChangeLog,
        employment_contracts: EmploymentContract,
        holidays: Holiday,
        hr_permissions: HrPermission,
        leave_requests: LeaveRequest,
        leave_types: LeaveType,
        leave_balances: LeaveBalance,
        payroll_records: PayrollRecord,
        payroll_components: PayrollComponent,
        employee_payroll_components: EmployeePayrollComponent,
        performance_reviews: PerformanceReview,
        rewards_recognitions: RewardRecognition,
        salary_adjustments: SalaryAdjustment,
        shifts: Shift,
        social_insurance_records: SocialInsuranceRecord,
        training_enrollments: TrainingEnrollment,
        training_programs: TrainingProgram,
        user_documents: UserDocument,
        leave_early_requests: LeaveEarlyRequest
    };

    // Prepare association targets (include shared models like users, departments)
    const associationTargets = {
        ...allModels,
        ...sharedModels,
        users: sharedModels.users || allModels.User, // Ensure users model is available
        departments: sharedModels.departments || allModels.Department
    };

    // Call associate methods for all models (only once per unique model instance)
    // Use a Set to track already associated models to avoid duplicate associations
    const associatedModels = new Set();
    Object.values(allModels).forEach(model => {
        if (model && model.associate && typeof model.associate === 'function' && !associatedModels.has(model)) {
            associatedModels.add(model);
            model.associate(associationTargets);
        }
    });

    return allModels;
};

module.exports = initModels;

