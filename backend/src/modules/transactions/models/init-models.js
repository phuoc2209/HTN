var DataTypes = require("sequelize").DataTypes;
var _accounts = require("./accounts");
var _approvals = require("./approvals");
var _attachments = require("./attachments");
var _audit_logs = require("./audit_logs");
var _categories = require("./categories");
var _contracts = require("./contracts");
var _departments = require("./departments");
var _import_templates = require("./import_templates");
var _invoices = require("./invoices");
var _notifications = require("./notifications");
var _partners = require("./partners");
var _project_budgets = require("./project_budgets");
var _projects = require("./projects");
var _rules = require("./rules");
var _transaction_splits = require("./transaction_splits");
var _transactions = require("./transactions");
var _users = require("./users");

function initModels(sequelize) {
  var accounts = _accounts(sequelize, DataTypes);
  var approvals = _approvals(sequelize, DataTypes);
  var attachments = _attachments(sequelize, DataTypes);
  var audit_logs = _audit_logs(sequelize, DataTypes);
  var categories = _categories(sequelize, DataTypes);
  var contracts = _contracts(sequelize, DataTypes);
  var departments = _departments(sequelize, DataTypes);
  var import_templates = _import_templates(sequelize, DataTypes);
  var invoices = _invoices(sequelize, DataTypes);
  var notifications = _notifications(sequelize, DataTypes);
  var partners = _partners(sequelize, DataTypes);
  var project_budgets = _project_budgets(sequelize, DataTypes);
  var projects = _projects(sequelize, DataTypes);
  var rules = _rules(sequelize, DataTypes);
  var transaction_splits = _transaction_splits(sequelize, DataTypes);
  var transactions = _transactions(sequelize, DataTypes);
  var users = _users(sequelize, DataTypes);

  // Define associations
  transactions.hasMany(transaction_splits, { foreignKey: 'transaction_id', as: 'transaction_splits' });
  transaction_splits.belongsTo(transactions, { foreignKey: 'transaction_id', as: 'transaction' });

  projects.hasMany(transaction_splits, { foreignKey: 'project_id', as: 'transaction_splits' });
  transaction_splits.belongsTo(projects, { foreignKey: 'project_id', as: 'project' });

  // Project Manager association
  projects.belongsTo(users, { foreignKey: 'pm_user_id', as: 'pmUser' });
  users.hasMany(projects, { foreignKey: 'pm_user_id', as: 'managedProjects' });

  categories.hasMany(transaction_splits, { foreignKey: 'category_id', as: 'transaction_splits' });
  transaction_splits.belongsTo(categories, { foreignKey: 'category_id', as: 'category' });

  // Department associations
  departments.associate({ users });
  users.belongsTo(departments, { foreignKey: 'department_id', as: 'department' });

  return {
    accounts,
    approvals,
    attachments,
    audit_logs,
    categories,
    contracts,
    departments,
    import_templates,
    invoices,
    notifications,
    partners,
    project_budgets,
    projects,
    rules,
    transaction_splits,
    transactions,
    users,
  };
}
module.exports = initModels;
module.exports.initModels = initModels;
module.exports.default = initModels;
