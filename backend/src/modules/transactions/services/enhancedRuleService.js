class EnhancedRuleService {
    constructor(models) {
        this.models = models;
    }

    async applyRulesToTransaction(transaction) {
        try {
            const { rules, projects, categories } = this.models;

            // Get active rules ordered by priority
            const activeRules = await rules.findAll({
                where: { is_active: true },
                order: [['priority', 'ASC']],
                include: [
                    {
                        model: projects,
                        as: 'assignProject',
                        attributes: ['id', 'code', 'name']
                    },
                    {
                        model: categories,
                        as: 'assignCategory',
                        attributes: ['id', 'code', 'name']
                    }
                ]
            });

            for (const rule of activeRules) {
                if (await this.matchesRule(transaction, rule)) {
                    return {
                        projectId: rule.assign_project_id,
                        categoryId: rule.assign_category_id,
                        matchedRule: {
                            id: rule.id,
                            priority: rule.priority,
                            description: this.getRuleDescription(rule)
                        }
                    };
                }
            }

            return null; // No rules matched
        } catch (error) {
            console.error('Error applying rules:', error);
            throw error;
        }
    }

    async matchesRule(transaction, rule) {
        try {
            switch (rule.match_type) {
                case 'keyword':
                    return this.matchesKeyword(transaction, rule);

                case 'regex':
                    return this.matchesRegex(transaction, rule);

                case 'amount_range':
                    return this.matchesAmountRange(transaction, rule);

                case 'exact_amount':
                    return this.matchesExactAmount(transaction, rule);

                default:
                    return this.matchesKeyword(transaction, rule);
            }
        } catch (error) {
            console.error('Error matching rule:', error);
            return false;
        }
    }

    matchesKeyword(transaction, rule) {
        const fieldValue = this.getFieldValue(transaction, rule.field_to_match);
        if (!fieldValue) return false;

        const keywords = rule.pattern_to_match.toLowerCase().split(',').map(k => k.trim());
        const searchValue = fieldValue.toLowerCase();

        return keywords.some(keyword => searchValue.includes(keyword));
    }

    matchesRegex(transaction, rule) {
        const fieldValue = this.getFieldValue(transaction, rule.field_to_match);
        if (!fieldValue) return false;

        try {
            const regex = new RegExp(rule.pattern_to_match, 'i');
            return regex.test(fieldValue);
        } catch (error) {
            console.error('Invalid regex pattern:', rule.pattern_to_match);
            return false;
        }
    }

    matchesAmountRange(transaction, rule) {
        if (rule.field_to_match !== 'amount') return false;

        const amount = parseFloat(transaction.amount);
        const minAmount = parseFloat(rule.amount_min || 0);
        const maxAmount = parseFloat(rule.amount_max || Number.MAX_SAFE_INTEGER);

        return amount >= minAmount && amount <= maxAmount;
    }

    matchesExactAmount(transaction, rule) {
        if (rule.field_to_match !== 'amount') return false;

        const amount = parseFloat(transaction.amount);
        const exactAmount = parseFloat(rule.exact_amount);

        // Allow small tolerance for floating point comparison
        return Math.abs(amount - exactAmount) < 0.01;
    }

    getFieldValue(transaction, field) {
        switch (field) {
            case 'description':
                return transaction.description || '';
            case 'counterparty':
                return transaction.counterparty || '';
            case 'amount':
                return transaction.amount || 0;
            case 'ref_no':
                return transaction.ref_no || '';
            case 'channel':
                return transaction.channel || '';
            default:
                return '';
        }
    }

    getRuleDescription(rule) {
        switch (rule.match_type) {
            case 'keyword':
                return `Từ khóa "${rule.pattern_to_match}" trong ${rule.field_to_match}`;

            case 'regex':
                return `Regex "${rule.pattern_to_match}" trong ${rule.field_to_match}`;

            case 'amount_range':
                return `Số tiền từ ${Number(rule.amount_min).toLocaleString('vi-VN')} đến ${Number(rule.amount_max).toLocaleString('vi-VN')} VNĐ`;

            case 'exact_amount':
                return `Số tiền chính xác ${Number(rule.exact_amount).toLocaleString('vi-VN')} VNĐ`;

            default:
                return `Quy tắc ${rule.match_type} cho ${rule.field_to_match}`;
        }
    }

    async createRule(ruleData) {
        try {
            const { rules } = this.models;

            // Validate rule data based on match type
            this.validateRuleData(ruleData);

            const rule = await rules.create(ruleData);
            return rule;
        } catch (error) {
            console.error('Error creating rule:', error);
            throw error;
        }
    }

    validateRuleData(ruleData) {
        if (ruleData.match_type === 'amount_range') {
            if (!ruleData.amount_min && !ruleData.amount_max) {
                throw new Error('amount_range requires amount_min or amount_max');
            }
            if (ruleData.amount_min && ruleData.amount_max && ruleData.amount_min > ruleData.amount_max) {
                throw new Error('amount_min cannot be greater than amount_max');
            }
        }

        if (ruleData.match_type === 'exact_amount') {
            if (!ruleData.exact_amount) {
                throw new Error('exact_amount requires exact_amount value');
            }
        }

        if (ruleData.match_type === 'regex') {
            try {
                new RegExp(ruleData.pattern_to_match, 'i');
            } catch (error) {
                throw new Error('Invalid regex pattern: ' + error.message);
            }
        }
    }

    async testRule(transaction, ruleData) {
        try {
            // Create a temporary rule object for testing
            const tempRule = {
                ...ruleData,
                id: 'test',
                priority: 1,
                is_active: true
            };

            const matches = await this.matchesRule(transaction, tempRule);

            return {
                matches,
                description: this.getRuleDescription(tempRule),
                fieldValue: this.getFieldValue(transaction, tempRule.field_to_match)
            };
        } catch (error) {
            console.error('Error testing rule:', error);
            throw error;
        }
    }

    async bulkApplyRules(transactionIds) {
        try {
            const { transactions, transaction_splits } = this.models;
            const results = [];

            for (const transactionId of transactionIds) {
                const transaction = await transactions.findByPk(transactionId);
                if (!transaction) continue;

                const ruleResult = await this.applyRulesToTransaction(transaction);
                if (ruleResult) {
                    // Create transaction split if rule matched
                    await transaction_splits.create({
                        transaction_id: transactionId,
                        project_id: ruleResult.projectId,
                        category_id: ruleResult.categoryId,
                        amount: transaction.amount,
                        note: `Auto-assigned by rule: ${ruleResult.matchedRule.description}`
                    });

                    // Update transaction status
                    await transaction.update({ status: 'assigned' });

                    results.push({
                        transactionId,
                        matched: true,
                        rule: ruleResult.matchedRule
                    });
                } else {
                    results.push({
                        transactionId,
                        matched: false
                    });
                }
            }

            return results;
        } catch (error) {
            console.error('Error bulk applying rules:', error);
            throw error;
        }
    }
}

module.exports = EnhancedRuleService;









