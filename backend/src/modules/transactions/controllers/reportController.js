const ReportService = require('../services/reportService');
const KeywordAnalysisService = require('../services/keywordAnalysisService');

exports.projectPnL = async (req, res) => {
    try {
        const { project_id, from, to } = req.query;
        const reportService = new ReportService(req.models);

        const pnlData = await reportService.getProjectPnL(project_id, from, to);

        if (req.query.export === 'pdf') {
            const PDFDocument = require('pdfkit');
            const doc = new PDFDocument({ size: 'A4', margin: 36 });

            // Set headers before piping
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename="project-pnl.pdf"');
            res.setHeader('Cache-Control', 'no-cache');

            // Pipe the document to response
            doc.pipe(res);

            doc.fontSize(16).text('HTN - Project P&L Report', { align: 'center' });
            doc.moveDown(2);
            doc.fontSize(12).text(`Project ID: ${project_id || 'All Projects'}`);
            doc.text(`Period: ${from || 'N/A'} - ${to || 'N/A'}`);
            doc.moveDown(2);

            // Add table-like structure
            doc.fontSize(14).text('Financial Summary:', { underline: true });
            doc.moveDown();
            doc.fontSize(12);
            doc.text(`Income: ${Number(pnlData.income || 0).toLocaleString('vi-VN')} VNĐ`, { indent: 20 });
            doc.text(`Expense: ${Number(pnlData.expense || 0).toLocaleString('vi-VN')} VNĐ`, { indent: 20 });
            doc.text(`Profit: ${Number(pnlData.profit || 0).toLocaleString('vi-VN')} VNĐ`, { indent: 20 });

            if (pnlData.transactionCount) {
                doc.moveDown();
                doc.text(`Transaction Count: ${pnlData.transactionCount}`, { indent: 20 });
            }

            doc.end();
            return;
        } else if (req.query.export === 'excel' || req.query.export === 'csv') {
            console.log('🚀 Excel export requested for project:', project_id);
            const xlsx = require('xlsx');

            try {
                // Get transactions for the project - simplified approach
                console.log('🚀 Fetching transactions for project:', project_id);
                const transactions = await req.models.transactions.findAll({
                    include: [{
                        model: req.models.transaction_splits,
                        as: 'transaction_splits',
                        where: { project_id: project_id },
                        required: true
                    }],
                    order: [['value_date', 'DESC']]
                });
                console.log('🚀 Found transactions:', transactions.length);

                // Summary data
                const summaryRows = [
                    { Metric: 'Tổng Thu', Amount: pnlData.income },
                    { Metric: 'Tổng Chi', Amount: pnlData.expense },
                    { Metric: 'Lãi/Lỗ', Amount: pnlData.profit },
                    { Metric: 'Số Giao Dịch', Amount: transactions.length }
                ];

                // Transaction data
                const transactionRows = transactions.map(t => ({
                    'Ngày hiệu lực': t.value_date,
                    'Ngày giao dịch': t.transaction_date,
                    'Số GD': t.ref_no || '',
                    'Nội dung': t.description,
                    'Số tiền rút ra': t.amount_withdrawn || 0,
                    'Số tiền gửi vào': t.amount_deposited || 0,
                    'Số dư': t.balance || 0,
                    'Trạng thái': t.status
                }));

                if (req.query.export === 'csv') {
                    const ws = xlsx.utils.json_to_sheet([...summaryRows, ...transactionRows]);
                    const csv = xlsx.utils.sheet_to_csv(ws);
                    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
                    res.setHeader('Content-Disposition', 'attachment; filename="bao-cao-du-an.csv"');
                    res.setHeader('Cache-Control', 'no-cache');
                    return res.send(csv);
                } else {
                    const wb = xlsx.utils.book_new();

                    // Create beautiful summary sheet
                    const summaryData = [
                        // Header
                        ['BÁO CÁO TÀI CHÍNH DỰ ÁN'],
                        [''],
                        ['Từ ngày:', from],
                        ['Đến ngày:', to],
                        [''],
                        // Summary section
                        ['TÓM TẮT TÀI CHÍNH'],
                        [''],
                        ['Chỉ số', 'Giá trị (VNĐ)'],
                        ['Tổng Thu', pnlData.income || 0],
                        ['Tổng Chi', pnlData.expense || 0],
                        ['Lãi/Lỗ', pnlData.profit || 0],
                        ['Số Giao Dịch', transactions.length],
                        [''],
                        // Monthly data if available
                        ...(pnlData.monthlyData ? [
                            ['BIỂU ĐỒ THU CHI THEO THÁNG'],
                            [''],
                            ['Tháng', 'Thu (VNĐ)', 'Chi (VNĐ)', 'Lãi/Lỗ (VNĐ)'],
                            ...Object.entries(pnlData.monthlyData).map(([month, data]) => [
                                month,
                                data.income || 0,
                                data.expense || 0,
                                (data.income || 0) - (data.expense || 0)
                            ])
                        ] : [])
                    ];

                    const summaryWs = xlsx.utils.aoa_to_sheet(summaryData);

                    // Style the summary sheet
                    const summaryRange = xlsx.utils.decode_range(summaryWs['!ref']);
                    for (let row = summaryRange.s.r; row <= summaryRange.e.r; row++) {
                        for (let col = summaryRange.s.c; col <= summaryRange.e.c; col++) {
                            const cellAddress = xlsx.utils.encode_cell({ r: row, c: col });
                            if (!summaryWs[cellAddress]) continue;

                            // Header styling
                            if (row === 0) {
                                summaryWs[cellAddress].s = {
                                    font: { bold: true, size: 16, color: { rgb: "FFFFFF" } },
                                    fill: { fgColor: { rgb: "2563EB" } },
                                    alignment: { horizontal: "center" }
                                };
                            }
                            // Section headers
                            else if (row === 5 || (pnlData.monthlyData && row === 13)) {
                                summaryWs[cellAddress].s = {
                                    font: { bold: true, size: 12, color: { rgb: "FFFFFF" } },
                                    fill: { fgColor: { rgb: "1E40AF" } },
                                    alignment: { horizontal: "center" }
                                };
                            }
                            // Data rows
                            else if (row >= 7 && row <= 10) {
                                summaryWs[cellAddress].s = {
                                    font: { size: 11 },
                                    fill: { fgColor: { rgb: row % 2 === 0 ? "F8FAFC" : "FFFFFF" } },
                                    border: {
                                        top: { style: "thin", color: { rgb: "E5E7EB" } },
                                        bottom: { style: "thin", color: { rgb: "E5E7EB" } },
                                        left: { style: "thin", color: { rgb: "E5E7EB" } },
                                        right: { style: "thin", color: { rgb: "E5E7EB" } }
                                    }
                                };
                            }
                        }
                    }

                    // Set column widths
                    summaryWs['!cols'] = [
                        { width: 25 },
                        { width: 20 },
                        { width: 20 },
                        { width: 20 }
                    ];

                    xlsx.utils.book_append_sheet(wb, summaryWs, 'Tóm tắt');

                    // Create beautiful transactions sheet
                    const transactionData = [
                        // Header
                        ['CHI TIẾT GIAO DỊCH'],
                        [''],
                        ['Ngày hiệu lực', 'Ngày giao dịch', 'Số GD', 'Nội dung', 'Số tiền rút ra', 'Số tiền gửi vào', 'Số dư'],
                        ...transactions.map(t => [
                            t.value_date,
                            t.transaction_date,
                            t.ref_no || '',
                            t.description || '',
                            t.amount_withdrawn || 0,
                            t.amount_deposited || 0,
                            t.balance || 0
                        ])
                    ];

                    const transactionWs = xlsx.utils.aoa_to_sheet(transactionData);

                    // Style the transactions sheet
                    const transactionRange = xlsx.utils.decode_range(transactionWs['!ref']);
                    for (let row = transactionRange.s.r; row <= transactionRange.e.r; row++) {
                        for (let col = transactionRange.s.c; col <= transactionRange.e.c; col++) {
                            const cellAddress = xlsx.utils.encode_cell({ r: row, c: col });
                            if (!transactionWs[cellAddress]) continue;

                            // Header styling
                            if (row === 0) {
                                transactionWs[cellAddress].s = {
                                    font: { bold: true, size: 16, color: { rgb: "FFFFFF" } },
                                    fill: { fgColor: { rgb: "2563EB" } },
                                    alignment: { horizontal: "center" }
                                };
                            }
                            // Column headers
                            else if (row === 2) {
                                transactionWs[cellAddress].s = {
                                    font: { bold: true, size: 11, color: { rgb: "FFFFFF" } },
                                    fill: { fgColor: { rgb: "1E40AF" } },
                                    alignment: { horizontal: "center" },
                                    border: {
                                        top: { style: "thin", color: { rgb: "FFFFFF" } },
                                        bottom: { style: "thin", color: { rgb: "FFFFFF" } },
                                        left: { style: "thin", color: { rgb: "FFFFFF" } },
                                        right: { style: "thin", color: { rgb: "FFFFFF" } }
                                    }
                                };
                            }
                            // Data rows
                            else if (row >= 3) {
                                transactionWs[cellAddress].s = {
                                    font: { size: 10 },
                                    fill: { fgColor: { rgb: row % 2 === 0 ? "F8FAFC" : "FFFFFF" } },
                                    border: {
                                        top: { style: "thin", color: { rgb: "E5E7EB" } },
                                        bottom: { style: "thin", color: { rgb: "E5E7EB" } },
                                        left: { style: "thin", color: { rgb: "E5E7EB" } },
                                        right: { style: "thin", color: { rgb: "E5E7EB" } }
                                    }
                                };
                            }
                        }
                    }

                    // Set column widths for transactions
                    transactionWs['!cols'] = [
                        { width: 12 }, // Ngày hiệu lực
                        { width: 15 }, // Ngày giao dịch
                        { width: 10 }, // Số GD
                        { width: 30 }, // Nội dung
                        { width: 15 }, // Số tiền rút ra
                        { width: 15 }, // Số tiền gửi vào
                        { width: 15 }  // Số dư
                    ];

                    xlsx.utils.book_append_sheet(wb, transactionWs, 'Giao dịch');

                    const buf = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
                    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                    res.setHeader('Content-Disposition', 'attachment; filename="bao-cao-du-an.xlsx"');
                    res.setHeader('Cache-Control', 'no-cache');
                    return res.send(buf);
                }
            } catch (exportError) {
                console.error('🚀 Excel export error:', exportError);
                return res.status(500).json({ success: false, message: 'Lỗi xuất Excel: ' + exportError.message });
            }
        }
        return res.json({ success: true, data: pnlData });
    } catch (e) {
        console.error('Error in projectPnL:', e);
        return res.status(500).json({ success: false, message: 'Lỗi báo cáo P&L dự án: ' + e.message });
    }
};

exports.dashboard = async (req, res) => {
    try {
        const reportService = new ReportService(req.models);
        const stats = await reportService.getDashboardStats();
        return res.json({ success: true, data: stats });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi dashboard' });
    }
};

exports.partnerReport = async (req, res) => {
    try {
        const { partner_id, from, to } = req.query;
        const reportService = new ReportService(req.models);
        const report = await reportService.getPartnerReport(partner_id, from, to);
        return res.json({ success: true, data: report });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi báo cáo đối tác' });
    }
};

exports.cashFlowReport = async (req, res) => {
    try {
        const { year, from, to } = req.query;
        const reportService = new ReportService(req.models);
        const report = await reportService.getMonthlyCashFlow(year, from, to);
        return res.json({ success: true, data: report });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi báo cáo dòng tiền' });
    }
};

exports.projectPerformance = async (req, res) => {
    try {
        const { from, to } = req.query;
        const reportService = new ReportService(req.models);
        const report = await reportService.getProjectPerformanceReport(from, to);
        return res.json({ success: true, data: report });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi báo cáo hiệu suất dự án' });
    }
};

exports.totalStats = async (req, res) => {
    try {
        const reportService = new ReportService(req.models);
        const stats = await reportService.getTotalStats();
        return res.json({ success: true, data: stats });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi tính toán thống kê tổng quan' });
    }
};

exports.keywordAnalysis = async (req, res) => {
    try {
        const keywordService = new KeywordAnalysisService(req.models);
        const { from, to } = req.query;

        const analysis = await keywordService.analyzeKeywords({ fromDate: from, toDate: to });

        return res.json({ success: true, data: analysis });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi phân tích từ khóa' });
    }
};

exports.keywordTrends = async (req, res) => {
    try {
        const keywordService = new KeywordAnalysisService(req.models);
        const { keyword, months } = req.query;

        if (!keyword) {
            return res.status(400).json({ success: false, message: 'Thiếu từ khóa' });
        }

        const trends = await keywordService.getKeywordTrends(keyword, parseInt(months) || 12);

        return res.json({ success: true, data: trends });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi lấy xu hướng từ khóa' });
    }
};

exports.keywordInsights = async (req, res) => {
    try {
        const keywordService = new KeywordAnalysisService(req.models);
        const insights = await keywordService.getKeywordInsights();

        return res.json({ success: true, data: insights });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi lấy insights từ khóa' });
    }
};

exports.monthlyReport = async (req, res) => {
    try {
        const { year, month } = req.query;

        if (!year || !month) {
            return res.status(400).json({
                success: false,
                message: 'Thiếu tham số year hoặc month'
            });
        }

        const reportService = new ReportService(req.models);
        const monthlyData = await reportService.getMonthlyReport(parseInt(year), parseInt(month));

        if (req.query.export === 'excel') {
            const xlsx = require('xlsx');

            try {
                // Build Excel data with project-based structure
                const excelData = [
                    // Main header
                    [`BÁO CÁO GIAO DỊCH THÁNG ${month}/${year}`],
                    [''],
                    ['Từ ngày:', monthlyData.startDate],
                    ['Đến ngày:', monthlyData.endDate],
                    [''],
                    // Summary section
                    ['TÓM TẮT TỔNG QUAN'],
                    [''],
                    ['Chỉ số', 'Giá trị (VNĐ)'],
                    ['Tổng Thu', monthlyData.totalIncome || 0],
                    ['Tổng Chi', monthlyData.totalExpense || 0],
                    ['Lãi/Lỗ', monthlyData.totalProfit || 0],
                    ['Số Giao Dịch', monthlyData.totalTransactions || 0],
                    ['Số Dự Án', monthlyData.projects.length || 0],
                    [''],
                ];

                // Add each project with its transactions
                for (const projectData of monthlyData.projects) {
                    // Project header
                    excelData.push(
                        ['═'.repeat(100)], // Separator
                        [`DỰ ÁN: ${projectData.project.code} - ${projectData.project.name}`],
                        [''],
                        ['Thông tin dự án'],
                        ['Mã dự án:', projectData.project.code],
                        ['Tên dự án:', projectData.project.name],
                        ['Ngày bắt đầu:', projectData.project.start_date || 'N/A'],
                        ['Ngày kết thúc:', projectData.project.end_date || 'Đang mở'],
                        [''],
                        ['Tổng kết tài chính'],
                        ['Thu (VNĐ):', projectData.income || 0],
                        ['Chi (VNĐ):', projectData.expense || 0],
                        ['Lãi/Lỗ (VNĐ):', projectData.profit || 0],
                        ['Số giao dịch:', projectData.transactionCount || 0],
                        ['']
                    );

                    // Project transactions
                    const projectTransactions = monthlyData.transactions.filter(
                        t => t.project_code === projectData.project.code
                    );

                    if (projectTransactions.length > 0) {
                        excelData.push(
                            ['Chi tiết giao dịch'],
                            [''],
                            ['Ngày hiệu lực', 'Ngày GD', 'Số GD', 'Nội dung', 'Rút ra (VNĐ)', 'Gửi vào (VNĐ)', 'Số dư (VNĐ)'],
                            ...projectTransactions.map(t => [
                                t.value_date || '',
                                t.transaction_date || '',
                                t.ref_no || '',
                                t.description || '',
                                t.amount_withdrawn || 0,
                                t.amount_deposited || 0,
                                t.balance || 0
                            ])
                        );
                    } else {
                        excelData.push(['Không có giao dịch']);
                    }

                    excelData.push(['']); // Empty row after each project
                }

                const ws = xlsx.utils.aoa_to_sheet(excelData);

                // Set column widths
                ws['!cols'] = [
                    { width: 20 }, // Column A
                    { width: 30 }, // Column B
                    { width: 15 }, // Column C
                    { width: 40 }, // Column D
                    { width: 18 }, // Column E
                    { width: 18 }, // Column F
                    { width: 18 }  // Column G
                ];

                // Apply basic styling
                const range = xlsx.utils.decode_range(ws['!ref']);
                for (let row = range.s.r; row <= range.e.r; row++) {
                    for (let col = range.s.c; col <= range.e.c; col++) {
                        const cellAddress = xlsx.utils.encode_cell({ r: row, c: col });
                        if (!ws[cellAddress]) continue;

                        // Main header (row 0)
                        if (row === 0) {
                            ws[cellAddress].s = {
                                font: { bold: true, size: 16, color: { rgb: "FFFFFF" } },
                                fill: { fgColor: { rgb: "2563EB" } },
                                alignment: { horizontal: "center" }
                            };
                        }
                        // Data rows
                        else if (row > 7 && row < 13) {
                            ws[cellAddress].s = {
                                font: { size: 11 },
                                fill: { fgColor: { rgb: row % 2 === 0 ? "F8FAFC" : "FFFFFF" } },
                                border: {
                                    top: { style: "thin", color: { rgb: "E5E7EB" } },
                                    bottom: { style: "thin", color: { rgb: "E5E7EB" } },
                                    left: { style: "thin", color: { rgb: "E5E7EB" } },
                                    right: { style: "thin", color: { rgb: "E5E7EB" } }
                                }
                            };
                        }
                    }
                }

                // Merge cells for main header
                ws['!merges'] = [
                    { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }, // Main header
                    { s: { r: 5, c: 0 }, e: { r: 5, c: 7 } }, // Summary section header
                    { s: { r: 14, c: 0 }, e: { r: 14, c: 7 } }, // Projects section header
                    { s: { r: 18 + monthlyData.projects.length + 2, c: 0 }, e: { r: 18 + monthlyData.projects.length + 2, c: 7 } } // Transactions section header
                ];

                const wb = xlsx.utils.book_new();
                xlsx.utils.book_append_sheet(wb, ws, `Tháng ${month}-${year}`);

                const buf = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
                res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                res.setHeader('Content-Disposition', `attachment; filename="bao-cao-thang-${month}-${year}.xlsx"`);
                res.setHeader('Cache-Control', 'no-cache');
                return res.send(buf);

            } catch (exportError) {
                console.error('🚀 Excel export error:', exportError);
                return res.status(500).json({
                    success: false,
                    message: 'Lỗi xuất Excel: ' + exportError.message
                });
            }
        }

        return res.json({ success: true, data: monthlyData });
    } catch (e) {
        console.error('Error in monthlyReport:', e);
        return res.status(500).json({
            success: false,
            message: 'Lỗi báo cáo theo tháng: ' + e.message
        });
    }
};



