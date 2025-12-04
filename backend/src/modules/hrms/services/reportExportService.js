/**
 * Report Export Service
 * Provides Excel and CSV export functionality for HR reports
 * Note: For full Excel support, install 'exceljs' package
 * For now, using CSV format which is compatible with Excel
 */

module.exports = (models) => {
    /**
     * Convert data to CSV format
     */
    const convertToCSV = (headers, rows) => {
        const csvRows = [headers];
        rows.forEach(row => csvRows.push(row));

        return csvRows
            .map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
            .join('\n');
    };

    /**
     * Export headcount report
     */
    const exportHeadcountReport = async (data) => {
        const headers = ['Status', 'Count'];
        const rows = data.byStatus.map(item => [item.status, item.count]);

        const departmentHeaders = ['Department', 'Count'];
        const departmentRows = data.byDepartment.map(item => [item.departmentName, item.count]);

        const csv = '# Headcount by Status\n' + convertToCSV(headers, rows) +
            '\n\n# Headcount by Department\n' + convertToCSV(departmentHeaders, departmentRows);

        return csv;
    };

    /**
     * Export leave report
     */
    const exportLeaveReport = async (data) => {
        const summaryHeaders = ['Status', 'Count', 'Total Days'];
        const summaryRows = data.summary.map(item => [item.status, item.count, item.days]);

        const topUsersHeaders = ['Employee Name', 'Department ID', 'Total Days'];
        const topUsersRows = data.topUsers.map(item => [item.name, item.departmentId, item.days]);

        const csv = '# Leave Summary\n' + convertToCSV(summaryHeaders, summaryRows) +
            '\n\n# Top Leave Users\n' + convertToCSV(topUsersHeaders, topUsersRows);

        return csv;
    };

    /**
     * Export contracts report
     */
    const exportContractsReport = async (data) => {
        const summaryHeaders = ['Contract Type', 'Status', 'Count'];
        const summaryRows = data.summary.map(item => [item.contractType, item.status, item.count]);

        const expiringHeaders = ['Employee Name', 'Department ID', 'Contract Type', 'End Date'];
        const expiringRows = data.expiringSoon.map(item => [
            item.employee?.name || '',
            item.employee?.department_id || '',
            item.contract_type,
            item.end_date
        ]);

        const csv = '# Contract Summary\n' + convertToCSV(summaryHeaders, summaryRows) +
            '\n\n# Expiring Soon\n' + convertToCSV(expiringHeaders, expiringRows);

        return csv;
    };

    /**
     * Export payroll report
     */
    const exportPayrollReport = async (data) => {
        const headers = ['Metric', 'Value'];
        const rows = [
            ['Total Cost', data.totalCost],
            ['Total Records', data.recordCount],
            ['Paid Count', data.paidCount],
            ['Unpaid Count', data.unpaidCount]
        ];

        return convertToCSV(headers, rows);
    };

    /**
     * Export performance report
     */
    const exportPerformanceReport = async (data) => {
        const headers = ['Review Type', 'Average Rating', 'Count'];
        const rows = data.breakdown.map(item => [item.reviewType, item.avgRating, item.count]);

        const summaryRows = [
            ['Pending Reviews', data.pending],
            ['Approved Reviews', data.approved]
        ];

        const csv = '# Performance Breakdown\n' + convertToCSV(headers, rows) +
            '\n\n# Summary\n' + convertToCSV(['Metric', 'Value'], summaryRows);

        return csv;
    };

    /**
     * Export insurance report
     */
    const exportInsuranceReport = async (records) => {
        const headers = ['Employee ID', 'Insurance Number', 'Contribution Rate', 'Salary Base', 'Status', 'Effective Date', 'Expiry Date'];
        const rows = records.map(record => [
            record.user_id,
            record.insurance_number,
            record.contribution_rate,
            record.salary_base,
            record.status,
            record.effective_date,
            record.expiry_date || 'N/A'
        ]);

        return convertToCSV(headers, rows);
    };

    /**
     * Set CSV response headers
     */
    const setCsvHeaders = (res, filename) => {
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Encoding', 'utf-8');
    };

    return {
        exportHeadcountReport,
        exportLeaveReport,
        exportContractsReport,
        exportPayrollReport,
        exportPerformanceReport,
        exportInsuranceReport,
        setCsvHeaders,
        convertToCSV
    };
};
