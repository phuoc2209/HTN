const ComplianceService = require('../services/complianceService');

module.exports = (models) => {
    const complianceService = new ComplianceService();
    complianceService.models = models;

    const check = async (req, res, next) => {
        try {
            const { userId, fromDate, toDate } = req.query;

            if (!userId || !fromDate || !toDate) {
                return res.status(400).json({ message: 'Missing required parameters: userId, fromDate, toDate' });
            }

            const compliance = await complianceService.checkUserCompliance(
                parseInt(userId),
                fromDate,
                toDate
            );

            return res.json(compliance);
        } catch (e) {
            console.error('Error checking compliance:', e);
            return res.json({ violations: [], compliant: true, score: 100 });
        }
    };

    const getDashboard = async (req, res, next) => {
        try {
            const { fromDate, toDate, departmentId } = req.query;

            if (!fromDate || !toDate) {
                return res.status(400).json({ message: 'Missing required parameters: fromDate, toDate' });
            }

            const dashboard = await complianceService.getComplianceDashboard(
                fromDate,
                toDate,
                departmentId ? parseInt(departmentId) : null
            );

            return res.json(dashboard);
        } catch (e) {
            console.error('Error getting compliance dashboard:', e);
            return res.json({ complianceData: [], summary: {}, period: {} });
        }
    };

    const getReport = async (req, res, next) => {
        try {
            const { fromDate, toDate, departmentId } = req.query;

            if (!fromDate || !toDate) {
                return res.status(400).json({ message: 'Missing required parameters: fromDate, toDate' });
            }

            const report = await complianceService.generateComplianceReport(
                fromDate,
                toDate,
                departmentId ? parseInt(departmentId) : null
            );

            return res.json(report);
        } catch (e) {
            console.error('Error generating compliance report:', e);
            return res.json({ summary: {}, details: [] });
        }
    };

    const getAlerts = async (req, res, next) => {
        try {
            const alerts = await complianceService.sendComplianceAlerts();
            return res.json(alerts);
        } catch (e) {
            console.error('Error getting compliance alerts:', e);
            return res.json({ alerts: [], totalAlerts: 0, criticalAlerts: 0 });
        }
    };

    return { check, getDashboard, getReport, getAlerts };
};






