class KeywordAnalysisService {
    constructor(models) {
        this.models = models;
    }

    async analyzeKeywords(filters = {}) {
        try {
            const { transactions, transaction_splits } = this.models;
            const { Op } = require('sequelize');

            // Build date filter
            const dateFilter = {};
            if (filters.fromDate || filters.toDate) {
                dateFilter.value_date = {};
                if (filters.fromDate) dateFilter.value_date[Op.gte] = filters.fromDate;
                if (filters.toDate) dateFilter.value_date[Op.lte] = filters.toDate;
            }

            // Get transactions with descriptions
            const transactionData = await transactions.findAll({
                where: {
                    ...dateFilter,
                    description: {
                        [Op.ne]: null,
                        [Op.ne]: ''
                    }
                },
                attributes: ['description', 'amount', 'direction'],
                raw: true
            });

            // Extract and count keywords
            const keywordCounts = {};
            const keywordAmounts = {};

            transactionData.forEach(transaction => {
                const keywords = this.extractKeywords(transaction.description);

                keywords.forEach(keyword => {
                    if (!keywordCounts[keyword]) {
                        keywordCounts[keyword] = 0;
                        keywordAmounts[keyword] = { income: 0, expense: 0 };
                    }

                    keywordCounts[keyword]++;

                    if (transaction.direction === 'income') {
                        keywordAmounts[keyword].income += parseFloat(transaction.amount);
                    } else {
                        keywordAmounts[keyword].expense += parseFloat(transaction.amount);
                    }
                });
            });

            // Convert to array and sort by count
            const keywordAnalysis = Object.keys(keywordCounts).map(keyword => ({
                keyword,
                count: keywordCounts[keyword],
                income: keywordAmounts[keyword].income,
                expense: keywordAmounts[keyword].expense,
                netAmount: keywordAmounts[keyword].income - keywordAmounts[keyword].expense
            })).sort((a, b) => b.count - a.count);

            return keywordAnalysis.slice(0, 20); // Top 20 keywords
        } catch (error) {
            console.error('Error analyzing keywords:', error);
            throw error;
        }
    }

    extractKeywords(description) {
        if (!description) return [];

        // Common Vietnamese stop words to ignore
        const stopWords = [
            'của', 'với', 'từ', 'và', 'trong', 'cho', 'để', 'tại', 'theo', 'về',
            'có', 'là', 'được', 'sẽ', 'đã', 'đang', 'sẽ', 'cũng', 'như', 'khi',
            'nếu', 'mà', 'hoặc', 'thì', 'do', 'bởi', 'qua', 'trên', 'dưới', 'ngoài',
            'trong', 'giữa', 'sau', 'trước', 'cuối', 'đầu', 'giữa', 'cùng', 'mỗi',
            'mọi', 'tất', 'cả', 'nhiều', 'ít', 'nhiều', 'một', 'hai', 'ba', 'bốn',
            'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'vnd', 'vnđ', 'đồng'
        ];

        // Clean and split description
        let cleanText = description
            .toLowerCase()
            .replace(/[^\p{L}\p{N}\s]/gu, ' ') // Remove special characters
            .replace(/\s+/g, ' ') // Normalize spaces
            .trim();

        // Split into words
        const words = cleanText.split(' ')
            .filter(word =>
                word.length >= 2 && // At least 2 characters
                !stopWords.includes(word) && // Not a stop word
                !/^\d+$/.test(word) // Not just numbers
            );

        // Extract meaningful phrases (2-3 word combinations)
        const phrases = [];
        for (let i = 0; i < words.length - 1; i++) {
            const phrase = `${words[i]} ${words[i + 1]}`;
            if (phrase.length >= 4) {
                phrases.push(phrase);
            }
        }

        // Extract 3-word phrases
        for (let i = 0; i < words.length - 2; i++) {
            const phrase = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
            if (phrase.length >= 6) {
                phrases.push(phrase);
            }
        }

        // Combine words and phrases, remove duplicates
        const allKeywords = [...words, ...phrases];
        const uniqueKeywords = [...new Set(allKeywords)];

        return uniqueKeywords;
    }

    async getKeywordTrends(keyword, months = 12) {
        try {
            const { transactions } = this.models;
            const { Op } = require('sequelize');

            // Get date range
            const endDate = new Date();
            const startDate = new Date();
            startDate.setMonth(startDate.getMonth() - months);

            const transactionData = await transactions.findAll({
                where: {
                    value_date: {
                        [Op.between]: [startDate, endDate]
                    },
                    description: {
                        [Op.like]: `%${keyword}%`
                    }
                },
                attributes: ['value_date', 'amount', 'direction'],
                raw: true
            });

            // Group by month
            const monthlyData = {};

            // Initialize all months
            for (let i = 0; i < months; i++) {
                const date = new Date();
                date.setMonth(date.getMonth() - i);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                monthlyData[monthKey] = { count: 0, income: 0, expense: 0 };
            }

            // Aggregate data
            transactionData.forEach(transaction => {
                const date = new Date(transaction.value_date);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

                if (monthlyData[monthKey]) {
                    monthlyData[monthKey].count++;

                    if (transaction.direction === 'income') {
                        monthlyData[monthKey].income += parseFloat(transaction.amount);
                    } else {
                        monthlyData[monthKey].expense += parseFloat(transaction.amount);
                    }
                }
            });

            return monthlyData;
        } catch (error) {
            console.error('Error getting keyword trends:', error);
            throw error;
        }
    }

    async getKeywordInsights() {
        try {
            const keywordAnalysis = await this.analyzeKeywords();

            const insights = {
                topKeywords: keywordAnalysis.slice(0, 10),
                highestIncomeKeyword: null,
                highestExpenseKeyword: null,
                mostFrequentKeyword: null,
                totalUniqueKeywords: keywordAnalysis.length
            };

            if (keywordAnalysis.length > 0) {
                insights.mostFrequentKeyword = keywordAnalysis[0];
                insights.highestIncomeKeyword = keywordAnalysis.reduce((max, current) =>
                    current.income > max.income ? current : max
                );
                insights.highestExpenseKeyword = keywordAnalysis.reduce((max, current) =>
                    current.expense > max.expense ? current : max
                );
            }

            return insights;
        } catch (error) {
            console.error('Error getting keyword insights:', error);
            throw error;
        }
    }
}

module.exports = KeywordAnalysisService;









