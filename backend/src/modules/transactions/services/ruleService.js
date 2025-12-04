const { Op } = require('sequelize');

class RuleService {
    constructor(models) {
        this.models = models;
    }

    async getAllRules() {
        return await this.models.rules.findAll({
            order: [['priority', 'ASC'], ['id', 'ASC']]
        });
    }

    async createRule(ruleData) {
        return await this.models.rules.create(ruleData);
    }

    async updateRule(id, ruleData) {
        return await this.models.rules.update(ruleData, { where: { id } });
    }

    async deleteRule(id) {
        return await this.models.rules.destroy({ where: { id }, force: true });
    }

    async applyRulesToTransactions() {
        const { rules, transactions, transaction_splits } = this.models;

        // Get active rules ordered by priority
        const activeRules = await rules.findAll({
            where: { is_active: true },
            order: [['priority', 'ASC']]
        });

        // Get unprocessed transactions
        const unprocessedTransactions = await transactions.findAll({
            where: { status: 'new' },
            limit: 5000
        });

        let affectedCount = 0;

        for (const transaction of unprocessedTransactions) {
            let matchedRule = null;

            // Try to match each rule
            for (const rule of activeRules) {
                const fieldValue = (transaction[rule.field_to_match] || '').toString();
                let isMatch = false;

                if (rule.match_type === 'regex') {
                    try {
                        const regex = new RegExp(rule.pattern_to_match, 'i');
                        isMatch = regex.test(fieldValue);
                    } catch (error) {
                        console.error(`Invalid regex pattern: ${rule.pattern_to_match}`);
                        isMatch = false;
                    }
                } else {
                    // Keyword matching
                    isMatch = fieldValue.toLowerCase().includes(
                        (rule.pattern_to_match || '').toLowerCase()
                    );
                }

                if (isMatch) {
                    matchedRule = rule;
                    break; // Use first matched rule
                }
            }

            // Apply matched rule
            if (matchedRule) {
                await transaction_splits.create({
                    transaction_id: transaction.id,
                    project_id: matchedRule.assign_project_id || null,
                    category_id: matchedRule.assign_category_id || null,
                    amount: null,
                    note: `Auto-assigned by rule: ${matchedRule.pattern_to_match}`
                });

                await transactions.update(
                    { status: 'classified' },
                    { where: { id: transaction.id } }
                );

                affectedCount++;
            }
        }

        return { affected: affectedCount };
    }

    async getRuleById(id) {
        return await this.models.rules.findByPk(id);
    }

    async updateRulePriority(id, newPriority) {
        return await this.models.rules.update(
            { priority: newPriority },
            { where: { id } }
        );
    }

    async toggleRuleStatus(id) {
        const rule = await this.models.rules.findByPk(id);
        if (!rule) return null;

        return await this.models.rules.update(
            { is_active: !rule.is_active },
            { where: { id } }
        );
    }
}

module.exports = RuleService;

