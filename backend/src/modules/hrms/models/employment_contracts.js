module.exports = (sequelize, DataTypes) => {
    const EmploymentContract = sequelize.define('employment_contracts', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            comment: 'ID của nhân viên'
        },
        contract_code: {
            type: DataTypes.STRING(50),
            unique: true,
            comment: 'Số hợp đồng'
        },
        contract_type: {
            type: DataTypes.ENUM('probation', 'fixed_term', 'indefinite', 'seasonal', 'project_based'),
            allowNull: false,
            defaultValue: 'probation',
            comment: 'Loại hợp đồng: thử việc, có thời hạn, vô thời hạn, theo mùa, theo dự án'
        },
        start_date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            comment: 'Ngày bắt đầu hợp đồng'
        },
        end_date: {
            type: DataTypes.DATEONLY,
            comment: 'Ngày kết thúc hợp đồng (null nếu vô thời hạn)'
        },
        position: {
            type: DataTypes.STRING(100),
            comment: 'Vị trí công việc'
        },
        department: {
            type: DataTypes.STRING(100),
            comment: 'Phòng ban'
        },
        base_salary: {
            type: DataTypes.DECIMAL(15, 2),
            comment: 'Lương cơ bản'
        },
        allowances: {
            type: DataTypes.JSON,
            comment: 'Các khoản phụ cấp (JSON: {housing: 1000000, transport: 500000, ...})'
        },
        working_hours: {
            type: DataTypes.STRING(100),
            defaultValue: '8:00-17:00',
            comment: 'Giờ làm việc'
        },
        probation_period: {
            type: DataTypes.INTEGER,
            comment: 'Thời gian thử việc (ngày)'
        },
        terms: {
            type: DataTypes.TEXT,
            comment: 'Điều khoản hợp đồng'
        },
        benefits: {
            type: DataTypes.JSON,
            comment: 'Quyền lợi (JSON: {insurance: true, annual_leave: 12, ...})'
        },
        status: {
            type: DataTypes.ENUM('draft', 'active', 'expired', 'terminated', 'renewed', 'cancelled'),
            defaultValue: 'draft',
            comment: 'Trạng thái: nháp, đang hiệu lực, hết hạn, chấm dứt, gia hạn, hủy'
        },
        signed_date: {
            type: DataTypes.DATEONLY,
            comment: 'Ngày ký hợp đồng'
        },
        signed_by: {
            type: DataTypes.INTEGER,
            comment: 'ID người ký (đại diện công ty)'
        },
        attachment_url: {
            type: DataTypes.STRING(500),
            comment: 'URL file hợp đồng đã scan'
        },
        termination_date: {
            type: DataTypes.DATEONLY,
            comment: 'Ngày chấm dứt hợp đồng'
        },
        termination_reason: {
            type: DataTypes.TEXT,
            comment: 'Lý do chấm dứt'
        },
        renewal_count: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
            comment: 'Số lần gia hạn'
        },
        version: {
            type: DataTypes.INTEGER,
            defaultValue: 1,
            comment: 'Phiên bản hợp đồng'
        },
        previous_contract_id: {
            type: DataTypes.INTEGER,
            comment: 'ID hợp đồng trước đó (nếu gia hạn)'
        },
        note: {
            type: DataTypes.TEXT,
            comment: 'Ghi chú'
        },
        created_by: {
            type: DataTypes.INTEGER,
            comment: 'ID người tạo'
        },
        created_at: {
            type: DataTypes.DATE
        },
        updated_at: {
            type: DataTypes.DATE
        }
    }, {
        tableName: 'employment_contracts',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
        underscored: true,
        indexes: [
            { fields: ['user_id'] },
            { fields: ['contract_code'], unique: true },
            { fields: ['contract_type'] },
            { fields: ['status'] },
            { fields: ['start_date'] },
            { fields: ['end_date'] },
            { fields: ['signed_by'] },
            { fields: ['previous_contract_id'] },
            { fields: ['version'] }
        ]
    });

    EmploymentContract.associate = (models) => {
        // Relationship with users table
        if (models.users) {
            EmploymentContract.belongsTo(models.users, {
                foreignKey: 'user_id',
                as: 'employee'
            });
            EmploymentContract.belongsTo(models.users, {
                foreignKey: 'signed_by',
                as: 'signer'
            });
            EmploymentContract.belongsTo(models.users, {
                foreignKey: 'created_by',
                as: 'creator'
            });
        }

        // Self-referencing for contract renewals
        EmploymentContract.belongsTo(EmploymentContract, {
            foreignKey: 'previous_contract_id',
            as: 'previousContract'
        });
        EmploymentContract.hasMany(EmploymentContract, {
            foreignKey: 'previous_contract_id',
            as: 'renewedContracts'
        });
    };

    return EmploymentContract;
};
