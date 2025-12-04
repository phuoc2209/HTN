const Sequelize = require('sequelize');

module.exports = function (sequelize, DataTypes) {
  const Users = sequelize.define('users', {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: 'email'
    },
    employee_code: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    department_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'departments',
        key: 'id'
      }
    },
    position: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    hire_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    base_salary: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
      defaultValue: 0.0
    },
    bank_account: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    emergency_contact: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    emergency_phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    password: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    role: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '["viewer"]',
      get() {
        const rawValue = this.getDataValue('role');
        if (!rawValue || rawValue === '') {
          return ['viewer'];
        }
        try {
          const parsed = JSON.parse(rawValue);
          if (Array.isArray(parsed)) {
            const cleanRoles = parsed.filter((role) => role && role.trim() !== '');
            return cleanRoles.length > 0 ? cleanRoles : ['viewer'];
          }
          return [parsed];
        } catch (_) {
          const cleanRole = String(rawValue).trim();
          return cleanRole ? [cleanRole] : ['viewer'];
        }
      },
      set(value) {
        try {
          if (Array.isArray(value)) {
            const cleanRoles = value.filter((role) => role && String(role).trim() !== '');
            const stringValue = JSON.stringify(cleanRoles.length > 0 ? cleanRoles : ['viewer']);
            this.setDataValue('role', stringValue);
          } else if (value !== null && value !== undefined && value !== '') {
            const stringValue = JSON.stringify([value]);
            this.setDataValue('role', stringValue);
          } else {
            this.setDataValue('role', JSON.stringify(['viewer']));
          }
        } catch (_) {
          this.setDataValue('role', JSON.stringify(['viewer']));
        }
      }
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'pending'),
      allowNull: true,
      defaultValue: 'active'
    },
    partner_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'partners',
        key: 'id'
      }
    },
    employment_status: {
      type: DataTypes.ENUM('probation', 'active', 'on_leave', 'resigned', 'terminated'),
      allowNull: false,
      defaultValue: 'active'
    },
    probation_end_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    last_working_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    manager_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    work_location: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    work_mode: {
      type: DataTypes.ENUM('onsite', 'remote', 'hybrid'),
      allowNull: true,
      defaultValue: 'onsite'
    },
    default_shift_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    date_of_birth: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other', 'undisclosed'),
      allowNull: true,
      defaultValue: 'undisclosed'
    },
    national_id_number: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    national_id_issued_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    national_id_issued_place: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    personal_email: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    tax_code: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    marital_status: {
      type: DataTypes.ENUM('single', 'married', 'other'),
      allowNull: true,
      defaultValue: 'single'
    },
    insurance_number: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'users',
    timestamps: true,
    paranoid: true,
    updatedAt: 'updated_at',
    createdAt: 'created_at',
    deletedAt: 'deleted_at',
    indexes: [
      {
        name: 'PRIMARY',
        unique: true,
        using: 'BTREE',
        fields: [{ name: 'id' }]
      },
      {
        name: 'email',
        unique: true,
        using: 'BTREE',
        fields: [{ name: 'email' }]
      }
    ]
  });

  Users.associate = (models) => {
    if (models.departments) {
      Users.belongsTo(models.departments, { foreignKey: 'department_id', as: 'department' });
    }
    if (models.partners) {
      Users.belongsTo(models.partners, { foreignKey: 'partner_id', as: 'partner' });
    }
    if (models.users) {
      Users.belongsTo(models.users, { foreignKey: 'manager_id', as: 'manager' });
      Users.hasMany(models.users, { foreignKey: 'manager_id', as: 'directReports' });
    }
  };

  return Users;
};
