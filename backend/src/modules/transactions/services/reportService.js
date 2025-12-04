const { Op } = require('sequelize');

class ReportService {
    constructor(models) {
        this.models = models;
    }

    async getProjectPnL(projectId, fromDate = null, toDate = null) {
        const { transactions, transaction_splits } = this.models;

        // Build date filter
        const dateFilter = {};
        if (fromDate || toDate) {
            dateFilter.value_date = {};
            if (fromDate) dateFilter.value_date[Op.gte] = fromDate;
            if (toDate) dateFilter.value_date[Op.lte] = toDate;
        }

        // Get transaction splits for the project
        const splits = await transaction_splits.findAll({
            where: { project_id: projectId },
            raw: true
        });

        if (splits.length === 0) {
            return { income: 0, expense: 0, profit: 0 };
        }

        const transactionIds = splits.map(s => s.transaction_id);

        // Get transactions with date filter
        const transactions_data = await transactions.findAll({
            where: {
                id: { [Op.in]: transactionIds },
                ...dateFilter
            },
            raw: true
        });

        let income = 0;
        let expense = 0;

        for (const split of splits) {
            const transaction = transactions_data.find(t => t.id === split.transaction_id);
            if (!transaction) continue;

            // Use split amount if available, otherwise use transaction amount
            const amount = Number(split.amount || transaction.amount);

            if (transaction.direction === 'income') {
                income += amount;
            } else {
                expense += amount;
            }
        }

        const profit = income - expense;

        return {
            income,
            expense,
            profit,
            transactionCount: transactions_data.length
        };
    }

    async getDashboardStats() {
        const { transactions, projects, transaction_splits } = this.models;

        const [
            totalTransactions,
            totalProjects,
            pendingTransactions
        ] = await Promise.all([
            transactions.count(),
            projects.count(),
            transactions.count({ where: { status: { [Op.in]: ['new', 'classified'] } } })
        ]);

        // Use the same logic as getTotalStats for consistency
        const assignedSplits = await transaction_splits.findAll({
            include: [{
                model: transactions,
                as: 'transaction',
                attributes: ['direction']
            }],
            raw: false
        });

        // Get unassigned transactions (those without splits)
        const allTransactionIds = assignedSplits.map(s => s.transaction_id);
        const unassignedTransactions = await transactions.findAll({
            where: {
                id: { [Op.notIn]: allTransactionIds },
                status: { [Op.in]: ['new', 'classified', 'assigned'] }
            },
            raw: true
        });

        let totalIncome = 0;
        let totalExpense = 0;

        // Calculate assigned amounts
        for (const split of assignedSplits) {
            const amount = Number(split.amount);
            if (split.transaction.direction === 'income') {
                totalIncome += amount;
            } else {
                totalExpense += amount;
            }
        }

        // Calculate unassigned amounts
        for (const transaction of unassignedTransactions) {
            const amount = Number(transaction.amount);
            if (transaction.direction === 'income') {
                totalIncome += amount;
            } else {
                totalExpense += amount;
            }
        }

        const activeProjects = await projects.count({ where: { status: 'open' } });

        return {
            totalTransactions: totalTransactions || 0,
            totalProjects: totalProjects || 0,
            activeProjects: activeProjects || 0,
            totalIncome: totalIncome,
            totalExpense: totalExpense,
            pendingTransactions: pendingTransactions || 0,
            netProfit: totalIncome - totalExpense
        };
    }

    async getPartnerReport(partnerId, fromDate = null, toDate = null) {
        const { transactions, partners } = this.models;

        const dateFilter = {};
        if (fromDate || toDate) {
            dateFilter.value_date = {};
            if (fromDate) dateFilter.value_date[Op.gte] = fromDate;
            if (toDate) dateFilter.value_date[Op.lte] = toDate;
        }

        const partner = await partners.findByPk(partnerId);
        if (!partner) {
            throw new Error('Partner not found');
        }

        const transactions_data = await transactions.findAll({
            where: {
                counterparty: { [Op.like]: `%${partner.name}%` },
                ...dateFilter
            },
            order: [['value_date', 'DESC']]
        });

        const income = transactions_data
            .filter(t => t.direction === 'income')
            .reduce((sum, t) => sum + Number(t.amount), 0);

        const expense = transactions_data
            .filter(t => t.direction === 'expense')
            .reduce((sum, t) => sum + Number(t.amount), 0);

        return {
            partner,
            transactions: transactions_data,
            income,
            expense,
            netAmount: income - expense,
            transactionCount: transactions_data.length
        };
    }

    async getMonthlyCashFlow(year = null, fromDate = null, toDate = null) {
        try {
            console.log('🔍 getMonthlyCashFlow called with:', { year, fromDate, toDate });

            const { transactions } = this.models;

            if (!transactions) {
                console.error('❌ Transactions model not found');
                throw new Error('Transactions model not found');
            }

            let startDate, endDate;

            if (fromDate && toDate) {
                // Use custom date range
                startDate = fromDate;
                endDate = toDate;
                console.log('📅 Using custom date range:', startDate, 'to', endDate);
            } else {
                // Use year-based range
                const currentYear = year || new Date().getFullYear();
                startDate = `${currentYear}-01-01`;
                endDate = `${currentYear}-12-31`;
                console.log('📅 Using year range:', startDate, 'to', endDate);
            }

            const transactions_data = await transactions.findAll({
                where: {
                    value_date: {
                        [Op.between]: [startDate, endDate]
                    }
                },
                order: [['value_date', 'ASC']],
                limit: 1000 // Limit for debugging
            });

            console.log(`✅ Found ${transactions_data.length} transactions`);

            // Group by month - determine range based on date range
            const monthlyData = {};

            // If it's a custom range, only show months in that range
            if (fromDate && toDate) {
                let currentDate = new Date(startDate);
                const endDateObj = new Date(endDate);

                // Ensure we don't go beyond the end date
                while (currentDate <= endDateObj) {
                    const monthKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
                    monthlyData[monthKey] = { income: 0, expense: 0, profit: 0 };

                    // Move to next month
                    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
                }
            } else {
                // Full year
                for (let month = 1; month <= 12; month++) {
                    monthlyData[month] = { income: 0, expense: 0, profit: 0 };
                }
            }

            console.log('📊 Monthly data keys:', Object.keys(monthlyData));

            transactions_data.forEach((transaction, index) => {
                try {
                    console.log(`Processing transaction ${index + 1}:`, {
                        id: transaction.id,
                        value_date: transaction.value_date,
                        amount: transaction.amount,
                        direction: transaction.direction
                    });

                    const transactionDate = new Date(transaction.value_date);
                    const month = transactionDate.getMonth() + 1;
                    const year = transactionDate.getFullYear();
                    const amount = Number(transaction.amount) || 0;

                    // Determine the key based on whether it's custom range or full year
                    let monthKey;
                    if (fromDate && toDate) {
                        monthKey = `${year}-${String(month).padStart(2, '0')}`;
                    } else {
                        monthKey = month;
                    }

                    console.log(`  -> Month key: ${monthKey}, Amount: ${amount}, Direction: ${transaction.direction}`);

                    if (monthlyData[monthKey]) {
                        if (transaction.direction === 'income') {
                            monthlyData[monthKey].income += amount;
                        } else {
                            monthlyData[monthKey].expense += amount;
                        }

                        monthlyData[monthKey].profit = monthlyData[monthKey].income - monthlyData[monthKey].expense;
                    } else {
                        console.log(`  -> Month key ${monthKey} not found in monthlyData`);
                    }
                } catch (txError) {
                    console.error('❌ Error processing transaction:', txError);
                }
            });

            const result = {
                year: fromDate && toDate ? null : (year || new Date().getFullYear()),
                monthlyData,
                totalIncome: Object.values(monthlyData).reduce((sum, data) => sum + (data.income || 0), 0),
                totalExpense: Object.values(monthlyData).reduce((sum, data) => sum + (data.expense || 0), 0),
                totalProfit: Object.values(monthlyData).reduce((sum, data) => sum + (data.profit || 0), 0)
            };

            console.log('✅ getMonthlyCashFlow result:', {
                totalIncome: result.totalIncome,
                totalExpense: result.totalExpense,
                totalProfit: result.totalProfit,
                monthCount: Object.keys(result.monthlyData).length
            });

            return result;

        } catch (error) {
            console.error('❌ Error in getMonthlyCashFlow:', error.message);
            console.error('Full error:', error);
            throw error;
        }
    }

    async getTotalStats() {
        const { transactions, transaction_splits } = this.models;

        // Get all assigned transactions (those with splits)
        const assignedSplits = await transaction_splits.findAll({
            include: [{
                model: transactions,
                as: 'transaction',
                attributes: ['direction']
            }],
            raw: false
        });

        // Get unassigned transactions (those without splits)
        const allTransactionIds = assignedSplits.map(s => s.transaction_id);
        const unassignedTransactions = await transactions.findAll({
            where: {
                id: { [Op.notIn]: allTransactionIds },
                status: { [Op.in]: ['new', 'classified', 'assigned'] }
            },
            raw: true
        });

        let assignedIncome = 0;
        let assignedExpense = 0;
        let unassignedIncome = 0;
        let unassignedExpense = 0;

        // Calculate assigned amounts
        for (const split of assignedSplits) {
            const amount = Number(split.amount);
            if (split.transaction.direction === 'income') {
                assignedIncome += amount;
            } else {
                assignedExpense += amount;
            }
        }

        // Calculate unassigned amounts
        for (const transaction of unassignedTransactions) {
            const amount = Number(transaction.amount);
            if (transaction.direction === 'income') {
                unassignedIncome += amount;
            } else {
                unassignedExpense += amount;
            }
        }

        return {
            assigned: {
                income: assignedIncome,
                expense: assignedExpense,
                profit: assignedIncome - assignedExpense,
                count: assignedSplits.length
            },
            unassigned: {
                income: unassignedIncome,
                expense: unassignedExpense,
                profit: unassignedIncome - unassignedExpense,
                count: unassignedTransactions.length
            },
            total: {
                income: assignedIncome + unassignedIncome,
                expense: assignedExpense + unassignedExpense,
                profit: (assignedIncome + unassignedIncome) - (assignedExpense + unassignedExpense),
                count: assignedSplits.length + unassignedTransactions.length
            }
        };
    }

    async getProjectPerformanceReport(fromDate = null, toDate = null) {
        try {
            const { projects, transaction_splits, transactions } = this.models;

            console.log('🔍 Getting project performance report...');

            // Get all projects first
            const projects_data = await projects.findAll({
                where: { status: 'open' },
                limit: 10 // Limit for testing
            });

            console.log(`✅ Found ${projects_data.length} projects`);

            // For each project, get transaction splits
            const performanceData = [];

            for (const project of projects_data) {
                try {
                    // Get transaction splits for this project
                    const splits = await transaction_splits.findAll({
                        where: { project_id: project.id },
                        include: [{
                            model: transactions,
                            as: 'transaction',
                            required: false
                        }],
                        limit: 100
                    });

                    let income = 0;
                    let expense = 0;
                    let transactionCount = 0;

                    splits.forEach(split => {
                        if (split.transaction) {
                            const transaction = split.transaction;
                            const amount = Number(split.amount || transaction.amount || 0);

                            if (transaction.direction === 'income') {
                                income += amount;
                            } else if (transaction.direction === 'expense') {
                                expense += amount;
                            }
                            transactionCount++;
                        }
                    });

                    const profit = income - expense;
                    const budgetUtilization = project.budget_amount > 0 ?
                        ((expense / project.budget_amount) * 100) : 0;

                    performanceData.push({
                        project: {
                            id: project.id,
                            name: project.name,
                            code: project.code,
                            budget_amount: project.budget_amount
                        },
                        income,
                        expense,
                        profit,
                        budgetUtilization,
                        transactionCount
                    });

                } catch (projectError) {
                    console.error(`❌ Error processing project ${project.name}:`, projectError.message);
                    // Continue with other projects
                    performanceData.push({
                        project: {
                            id: project.id,
                            name: project.name,
                            code: project.code,
                            budget_amount: project.budget_amount
                        },
                        income: 0,
                        expense: 0,
                        profit: 0,
                        budgetUtilization: 0,
                        transactionCount: 0
                    });
                }
            }

            // Sort by profit descending
            performanceData.sort((a, b) => b.profit - a.profit);

            console.log(`✅ Generated performance data for ${performanceData.length} projects`);
            return performanceData;

        } catch (error) {
            console.error('❌ Error in getProjectPerformanceReport:', error.message);
            console.error('Full error:', error);

            // Return empty array instead of throwing error
            return [];
        }
    }

    async getMonthlyReport(year, month) {
        try {
            const { projects, transaction_splits, transactions } = this.models;

            console.log(`🔍 Getting monthly report for ${year}-${month} (PROJECT-BASED)...`);

            // Calculate date range for the month
            const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
            const lastDay = new Date(year, month, 0).getDate();
            const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

            console.log(`📅 Month range: ${startDate} to ${endDate}`);

            // Find all projects whose date range overlaps with the selected month
            const projectsInMonth = await projects.findAll({
                where: {
                    [Op.or]: [
                        // Project starts within the month
                        {
                            start_date: {
                                [Op.between]: [startDate, endDate]
                            }
                        },
                        // Project ends within the month
                        {
                            end_date: {
                                [Op.between]: [startDate, endDate]
                            }
                        },
                        // Project spans the entire month
                        {
                            [Op.and]: [
                                { start_date: { [Op.lte]: startDate } },
                                { end_date: { [Op.gte]: endDate } }
                            ]
                        }
                    ]
                },
                order: [['code', 'ASC']]
            });

            console.log(`✅ Found ${projectsInMonth.length} projects overlapping with month`);
            console.log(`📋 Projects:`, projectsInMonth.map(p => ({ code: p.code, name: p.name, start: p.start_date, end: p.end_date })));

            const projectsData = [];
            const allTransactions = [];
            let totalIncome = 0;
            let totalExpense = 0;

            // For each project, get ALL its transactions
            for (const project of projectsInMonth) {
                console.log(`🔍 Processing project: ${project.code} - ${project.name}`);

                // Get all transaction splits for this project
                const projectSplits = await transaction_splits.findAll({
                    where: { project_id: project.id },
                    include: [{
                        model: transactions,
                        as: 'transaction',
                        required: true
                    }],
                    order: [[{ model: transactions, as: 'transaction' }, 'value_date', 'ASC']]
                });

                console.log(`  → Found ${projectSplits.length} transaction splits`);

                let projectIncome = 0;
                let projectExpense = 0;
                const processedTransactionIds = new Set();

                // Process each split
                for (const split of projectSplits) {
                    const transaction = split.transaction;

                    // Add to all transactions list (avoid duplicates)
                    if (!processedTransactionIds.has(transaction.id)) {
                        allTransactions.push({
                            value_date: transaction.value_date,
                            transaction_date: transaction.transaction_date,
                            ref_no: transaction.ref_no || '',
                            description: transaction.description || '',
                            amount_withdrawn: transaction.amount_withdrawn || 0,
                            amount_deposited: transaction.amount_deposited || 0,
                            balance: transaction.balance || 0,
                            direction: transaction.direction,
                            project_name: project.name,
                            project_code: project.code
                        });
                        processedTransactionIds.add(transaction.id);
                    }

                    // Calculate project income/expense from split amount
                    const amount = Number(split.amount || 0);
                    if (transaction.direction === 'income') {
                        projectIncome += amount;
                    } else if (transaction.direction === 'expense') {
                        projectExpense += amount;
                    }
                }

                const projectProfit = projectIncome - projectExpense;

                projectsData.push({
                    project: {
                        id: project.id,
                        name: project.name,
                        code: project.code,
                        start_date: project.start_date,
                        end_date: project.end_date
                    },
                    income: projectIncome,
                    expense: projectExpense,
                    profit: projectProfit,
                    transactionCount: processedTransactionIds.size
                });

                totalIncome += projectIncome;
                totalExpense += projectExpense;

                console.log(`  → Income: ${projectIncome}, Expense: ${projectExpense}, Profit: ${projectProfit}, Transactions: ${processedTransactionIds.size}`);
            }

            const totalProfit = totalIncome - totalExpense;

            console.log(`✅ Generated report for ${projectsData.length} projects`);
            console.log(`💰 Totals - Income: ${totalIncome}, Expense: ${totalExpense}, Profit: ${totalProfit}`);

            return {
                year,
                month,
                startDate,
                endDate,
                projects: projectsData,
                transactions: allTransactions,
                totalIncome,
                totalExpense,
                totalProfit,
                totalTransactions: allTransactions.length
            };

        } catch (error) {
            console.error('❌ Error in getMonthlyReport:', error.message);
            console.error('Full error:', error);
            throw error;
        }
    }

}

module.exports = ReportService;
