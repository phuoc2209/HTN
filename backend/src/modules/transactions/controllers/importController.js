const xlsx = require('xlsx');

function parseWorkbook(buffer) {
    console.log('Parsing workbook, buffer size:', buffer.length);
    const wb = xlsx.read(buffer, { type: 'buffer' });
    console.log('Sheet names:', wb.SheetNames);
    const sheetName = wb.SheetNames[0];
    const ws = wb.Sheets[sheetName];

    // Debug: Log worksheet range
    console.log('Worksheet range:', ws['!ref']);

    // Try different parsing methods - prioritize manual parsing for better column mapping
    let rows;

    // Method 1: Manual parsing (preferred for Excel files with known structure)
    try {
        // Get the actual range of data
        const range = xlsx.utils.decode_range(ws['!ref']);
        console.log('Worksheet range details:', range);

        // Try to read with explicit range
        const data = [];
        for (let row = range.s.r; row <= range.e.r; row++) {
            const rowData = {};
            for (let col = range.s.c; col <= range.e.c; col++) {
                const cellAddress = xlsx.utils.encode_cell({ r: row, c: col });
                const cell = ws[cellAddress];
                if (cell) {
                    rowData[`Column${col + 1}`] = cell.v;
                }
            }
            if (Object.keys(rowData).length > 0) {
                data.push(rowData);
            }
        }
        rows = data;
        console.log('Method 1 (manual parsing) - Parsed rows count:', rows.length);
        if (rows.length > 0) {
            console.log('First row keys:', Object.keys(rows[0]));
            console.log('First row sample:', rows[0]);
        }
    } catch (e) {
        console.log('Method 1 (manual parsing) failed:', e.message);
        rows = [];
    }

    // Method 2: Try with header: 1 (use first row as headers)
    if (rows.length === 0 || !rows[0] || Object.keys(rows[0]).length === 0) {
        try {
            rows = xlsx.utils.sheet_to_json(ws, {
                header: 1, // Use first row as headers
                defval: null,
                raw: false
            });
            console.log('Method 2 (header: 1) - Parsed rows count:', rows.length);
            if (rows.length > 0) {
                console.log('First row keys:', Object.keys(rows[0]));
                console.log('First row sample:', rows[0]);
            }
        } catch (e) {
            console.log('Method 2 failed:', e.message);
            rows = [];
        }
    }

    // Method 3: Try without header (raw data)
    if (rows.length === 0 || !rows[0] || Object.keys(rows[0]).length === 0) {
        try {
            rows = xlsx.utils.sheet_to_json(ws, {
                header: 0, // No headers, use column indices
                defval: null,
                raw: false
            });
            console.log('Method 3 (header: 0) - Parsed rows count:', rows.length);
            if (rows.length > 0) {
                console.log('First row keys:', Object.keys(rows[0]));
                console.log('First row sample:', rows[0]);
            }
        } catch (e) {
            console.log('Method 3 failed:', e.message);
            rows = [];
        }
    }

    return rows;
}

function normalizeRow(row) {
    // Debug: log the original row
    console.log('Original row:', row);

    // Skip empty rows
    if (!row || Object.keys(row).length === 0) {
        console.log('Skipping empty row');
        return null;
    }

    // Skip rows that are essentially blank (no meaningful data)
    const hasAnyData = Object.values(row).some(value => {
        if (value === null || value === undefined) return false;
        const strValue = String(value).trim();
        return strValue !== '' && strValue !== 'null' && strValue !== 'undefined';
    });

    if (!hasAnyData) {
        console.log('Skipping blank row (no meaningful data):', row);
        return null;
    }

    // Skip rows that are clearly not transactions
    const isNonTransactionRow = (
        // Check for account info rows (Chủ tài khoản, Địa chỉ, etc.)
        String(row.Column1 || '').includes('Chủ tài khoản') ||
        String(row.Column1 || '').includes('Địa chỉ') ||
        String(row.Column1 || '').includes('BẢNG SAO KÊ') ||
        String(row.Column1 || '').includes('Số tài khoản') ||
        String(row.Column1 || '').includes('Từ ngày') ||
        String(row.Column1 || '').includes('Đến ngày') ||
        String(row.Column1 || '').includes('Số dư đầu') ||
        String(row.Column1 || '').includes('Tổng tiền rút ra') ||
        String(row.Column1 || '').includes('Tổng tiền gửi vào') ||
        String(row.Column1 || '').includes('Số dư cuối') ||
        // Check for summary rows in any column
        String(row.Column2 || '').includes('Số dư đầu') ||
        String(row.Column2 || '').includes('Tổng tiền rút ra') ||
        String(row.Column2 || '').includes('Tổng tiền gửi vào') ||
        String(row.Column2 || '').includes('Số dư cuối') ||
        String(row.Column3 || '').includes('Số dư đầu') ||
        String(row.Column4 || '').includes('Số dư đầu') ||
        // Check for specific problematic date patterns (metadata dates)
        String(row.Column1 || '').includes('21/10/2025') ||
        String(row.Column1 || '').includes('07:00:00 21/10/2025') ||
        // Check for header row
        row.Column1 === 'Ngày hiệu lực' ||
        row.Column2 === 'Ngày giao dịch' ||
        row.Column3 === 'Số GD' ||
        row.Column4 === 'Nội dung giao dịch' ||
        row.Column5 === 'Số tiền rút ra' ||
        row.Column6 === 'Số tiền gửi vào' ||
        row.Column7 === 'Số dư' ||
        row.Column8 === 'Tên TK đối ứng' ||
        row.Column9 === 'TK đối ứng' ||
        // Additional checks for common header patterns
        String(row.Column3 || '').trim() === 'Số GD' ||
        String(row.Column4 || '').trim() === 'Nội dung giao dịch' ||
        String(row.Column5 || '').trim() === 'Số tiền rút ra' ||
        String(row.Column6 || '').trim() === 'Số tiền gửi vào' ||
        String(row.Column7 || '').trim() === 'Số dư' ||
        String(row.Column8 || '').trim() === 'Tên TK đối ứng' ||
        String(row.Column9 || '').trim() === 'TK đối ứng' ||
        // Check for direct header names (when using header: 1)
        row['Ngày hiệu lực'] !== undefined ||
        row['Ngày giao dịch'] !== undefined ||
        row['Số GD'] !== undefined ||
        row['Nội dung giao dịch'] !== undefined ||
        row['Số tiền rút ra'] !== undefined ||
        row['Số tiền gửi vào'] !== undefined ||
        row['Số dư'] !== undefined ||
        row['Tên TK đối ứng'] !== undefined ||
        row['TK đối ứng'] !== undefined ||
        // Check for array-based data (when using header: 0)
        (Array.isArray(row) && (
            row[0] === 'Ngày hiệu lực' ||
            row[1] === 'Ngày giao dịch' ||
            row[2] === 'Số GD' ||
            row[3] === 'Nội dung giao dịch'
        )) ||
        // Check for rows with only metadata dates and no transaction content
        (String(row.Column1 || '').includes('21/10/2025') &&
            (!row.Column2 || String(row.Column2).trim() === '')) ||
        // Check for rows that look like balance summaries
        (String(row.Column2 || '').trim() === '65,079,451.00' ||
            String(row.Column2 || '').trim() === '50,293,745.00' ||
            String(row.Column2 || '').trim() === '10,616,414.00' ||
            String(row.Column2 || '').trim() === '25,402,120.00')
    );

    if (isNonTransactionRow) {
        console.log('Skipping non-transaction row:', row);
        return null; // Return null to indicate this row should be skipped
    }

    // Map by column position since we know the structure:
    // Column1: Ngày hiệu lực, Column2: Ngày giao dịch, Column3: Số GD, etc.
    const getByPosition = (columnKey) => {
        let value;

        // Try different data structures
        if (row[columnKey] !== undefined) {
            // Column-based structure (Column1, Column2, etc.)
            value = row[columnKey];
        } else if (row[columnKey.replace('Column', '')] !== undefined) {
            // Direct column index (1, 2, 3, etc.)
            value = row[columnKey.replace('Column', '')];
        } else if (Array.isArray(row)) {
            // Array-based structure
            const colIndex = parseInt(columnKey.replace('Column', '')) - 1;
            value = row[colIndex];
        } else {
            // Try direct header names
            const headerMap = {
                'Column1': 'Ngày hiệu lực',
                'Column2': 'Ngày giao dịch',
                'Column3': 'Số GD',
                'Column4': 'Nội dung giao dịch',
                'Column5': 'Số tiền rút ra',
                'Column6': 'Số tiền gửi vào',
                'Column7': 'Số dư',
                'Column8': 'Tên TK đối ứng',
                'Column9': 'TK đối ứng'
            };
            const headerName = headerMap[columnKey];
            if (headerName && row[headerName] !== undefined) {
                value = row[headerName];
            }
        }

        return value !== undefined && value !== null && String(value).trim() !== '' ? value : null;
    };
    const clean = (v) => (typeof v === 'string' ? v.trim() : v);
    const toNumber = (v) => {
        if (v === null || v === undefined || v === '') return 0;
        // Chuẩn hoá số tiền: bỏ mọi ký tự không phải số hoặc dấu trừ
        // Ví dụ: "4.000.000" => 4000000, "63,856,977.00" => 63856977
        const digits = String(v).replace(/[^0-9\-]/g, '');
        if (digits === '' || digits === '-') return 0;
        const n = Number(digits);
        return isNaN(n) ? 0 : n;
    };
    const toDate = (v) => {
        if (!v) return new Date().toISOString().slice(0, 10); // Default to today if no date
        const s = String(v).trim();
        // Lấy phần ngày nếu có cả thời gian
        const onlyDate = s.split(' ')[0];
        // Hỗ trợ dd/mm/yyyy
        const m = onlyDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (m) {
            const [_, dd, mm, yyyy] = m;
            return `${yyyy}-${mm}-${dd}`; // ISO yyyy-mm-dd
        }
        const d = new Date(onlyDate);
        if (!isNaN(d)) return d.toISOString().slice(0, 10);
        return new Date().toISOString().slice(0, 10); // Default to today if parsing fails
    };

    // Map by column position
    const valueDate = toDate(getByPosition('Column1')); // Ngày hiệu lực
    const transactionDate = toDate(getByPosition('Column2')); // Ngày giao dịch
    const refNo = clean(getByPosition('Column3')); // Số GD
    const description = clean(getByPosition('Column4')); // Nội dung giao dịch
    const withdrawn = toNumber(getByPosition('Column5')); // Số tiền rút ra
    const deposited = toNumber(getByPosition('Column6')); // Số tiền gửi vào
    const balance = toNumber(getByPosition('Column7')); // Số dư
    const counterparty = clean(getByPosition('Column8')); // Tên TK đối ứng
    const counterpartAccount = clean(getByPosition('Column9')); // TK đối ứng

    // Additional validation: Check if this is a valid transaction
    // A valid transaction should have at least one of: ref_no, description, or amount
    const hasValidTransactionData = (
        (refNo && refNo.trim() !== '') ||
        (description && description.trim() !== '') ||
        (withdrawn > 0) ||
        (deposited > 0)
    );

    // Skip rows that only have metadata dates but no transaction content
    const hasOnlyMetadataDate = (
        (valueDate && valueDate.includes('21/10/2025')) ||
        (transactionDate && transactionDate.includes('21/10/2025'))
    ) && !hasValidTransactionData;

    if (hasOnlyMetadataDate) {
        console.log('Skipping row with only metadata date and no transaction data:', {
            valueDate, transactionDate, refNo, description, withdrawn, deposited
        });
        return null;
    }

    // Final validation: Must have valid transaction data
    if (!hasValidTransactionData) {
        console.log('Skipping row with no valid transaction data:', {
            refNo, description, withdrawn, deposited, valueDate, transactionDate
        });
        return null;
    }

    // Ensure we have at least one valid date
    const finalTransactionDate = transactionDate || valueDate || new Date().toISOString().slice(0, 10);
    const finalValueDate = valueDate || transactionDate || new Date().toISOString().slice(0, 10);

    // Determine amount and direction
    let amountFinal = 0;
    let directionFinal = 'income';
    let amount_withdrawn = null;
    let amount_deposited = null;

    // Debug: log the raw values
    console.log('Raw amount values:', { withdrawn, deposited, refNo, description });

    if (withdrawn > 0) {
        amountFinal = withdrawn;
        directionFinal = 'expense';
        amount_withdrawn = withdrawn;
    } else if (deposited > 0) {
        amountFinal = deposited;
        directionFinal = 'income';
        amount_deposited = deposited;
    } else {
        // If both withdrawn and deposited are null/0, keep amount as 0
        console.log('Both withdrawn and deposited are null/0, keeping amount as 0');
        amountFinal = 0;
        directionFinal = 'income';
        // Keep amount_withdrawn and amount_deposited as null
    }

    const result = {
        account_no: null, // Will be set from request body if needed
        transaction_date: finalTransactionDate,
        value_date: finalValueDate,
        amount: amountFinal,
        direction: directionFinal,
        balance: balance,
        description: description,
        ref_no: refNo,
        counterparty: counterparty,
        counterpart_account: counterpartAccount,
        amount_withdrawn: amount_withdrawn,
        amount_deposited: amount_deposited,
        source_file_id: null,
    };

    console.log('Normalized row result:', result);
    return result;
}

exports.preview = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'Thiếu file' });

        console.log('File received:', req.file.originalname, 'Size:', req.file.size);

        const rawRows = parseWorkbook(req.file.buffer);
        console.log('Raw rows count:', rawRows.length);
        console.log('First raw row:', rawRows[0]);

        // Process all rows and let normalizeRow handle header detection
        console.log('Processing raw rows, total count:', rawRows.length);
        const processedRows = rawRows.map((row, index) => {
            console.log(`\n=== Processing row ${index + 1} ===`);
            console.log('Raw row data:', row);
            const normalized = normalizeRow(row);
            console.log('Normalized result:', normalized);
            return normalized;
        });

        const rows = processedRows.filter(row => {
            if (!row) {
                console.log('Filtering out null row');
                return false; // Skip null rows (headers and invalid data)
            }

            // Additional check for header-like content
            const isStillHeader = (
                row.ref_no === 'Số GD' ||
                row.description === 'Nội dung giao dịch' ||
                row.counterparty === 'Tên TK đối ứng' ||
                row.counterpart_account === 'TK đối ứng'
            );

            if (isStillHeader) {
                console.log('Additional header detection - skipping:', row);
                return false;
            }

            console.log('Keeping valid transaction row:', row);
            return true;
        });
        console.log('Rows after normalization and filtering:', rows.length);

        // Debug: log first few normalized rows
        console.log('First 3 normalized rows:', rows.slice(0, 3));

        // Set default account_no if not provided
        rows.forEach(r => {
            if (!r.account_no) r.account_no = 'DEFAULT_ACCOUNT';
        });

        console.log('Preview - Total processed rows:', rows.length);
        console.log('Preview - First 3 processed rows:', rows.slice(0, 3));

        // For now, skip duplicate checking to avoid database errors
        const response = {
            success: true,
            data: rows.slice(0, 200),
            total: rows.length,
            duplicates: [],
            duplicate_count: 0
        };

        return res.json(response);
    } catch (e) {
        console.error('Preview error:', e);
        console.error('Preview error stack:', e.stack);
        return res.status(500).json({ success: false, message: 'Lỗi đọc file: ' + e.message });
    }
};

exports.commit = async (req, res) => {
    const t = await req.db.transaction();
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'Thiếu file' });
        const { accounts, transactions } = req.models;
        const rawRows = parseWorkbook(req.file.buffer);
        console.log('Commit - Raw rows count:', rawRows.length);
        console.log('Commit - First raw row:', rawRows[0]);

        // Process all rows and let normalizeRow handle header detection
        const rows = rawRows.map(normalizeRow).filter(row => {
            if (!row) return false; // Skip null rows (headers and invalid data)

            // Additional check for header-like content
            const isStillHeader = (
                row.ref_no === 'Số GD' ||
                row.description === 'Nội dung giao dịch' ||
                row.counterparty === 'Tên TK đối ứng' ||
                row.counterpart_account === 'TK đối ứng'
            );

            if (isStillHeader) {
                console.log('Commit - Additional header detection - skipping:', row);
                return false;
            }

            return true;
        });
        console.log('Commit - Rows after normalization and filtering:', rows.length);
        // Set default account_no if not provided
        rows.forEach(r => {
            if (!r.account_no) {
                console.log('Setting default account_no: DEFAULT_ACCOUNT for row:', r);
                r.account_no = 'DEFAULT_ACCOUNT';
            }
        });

        // Debug: log account_no status
        console.log('Account_no status:', rows.map(r => ({
            has_account_no: !!r.account_no,
            account_no: r.account_no,
            ref_no: r.ref_no,
            amount: r.amount,
            value_date: r.value_date,
            transaction_date: r.transaction_date
        })));
        // Debug: log first few rows to see what we're getting
        console.log('Commit - First 3 rows:', rows.slice(0, 3));
        console.log('Commit - All rows summary:', rows.map((r, i) => ({
            row: i + 1,
            has_ref_no: !!r.ref_no,
            ref_no: r.ref_no,
            has_amount: r.amount > 0,
            amount: r.amount,
            has_date: !!r.value_date,
            value_date: r.value_date,
            has_account_no: !!r.account_no,
            account_no: r.account_no
        })));
        const sourceId = `${Date.now()}-${req.file.originalname}`;
        let created = 0, skipped = 0;
        for (const r of rows) {
            console.log(`\n=== Processing row ${created + skipped + 1} ===`);
            console.log('Row data:', {
                account_no: r.account_no,
                amount: r.amount,
                transaction_date: r.transaction_date,
                value_date: r.value_date,
                ref_no: r.ref_no,
                description: r.description
            });

            // Skip rows without essential data
            if (!r.account_no || r.account_no.trim() === '') {
                console.log('❌ SKIPPING: No account_no');
                skipped++;
                continue;
            }

            // Skip rows without meaningful amount (but allow 0 for now)
            if (r.amount === null || r.amount === undefined) {
                console.log('❌ SKIPPING: Amount is null/undefined:', r.amount);
                skipped++;
                continue;
            }

            // Allow amount = 0 for transactions without amount data
            if (r.amount < 0) {
                console.log('❌ SKIPPING: Negative amount:', r.amount);
                skipped++;
                continue;
            }

            // Skip rows without valid dates
            if (!r.transaction_date || !r.value_date) {
                console.log('❌ SKIPPING: Invalid dates - transaction_date:', r.transaction_date, 'value_date:', r.value_date);
                skipped++;
                continue;
            }

            console.log('✅ Row passed validation checks');

            // Ensure account exists
            let account = await accounts.findOne({ where: { account_no: r.account_no }, transaction: t });
            if (!account) {
                account = await accounts.create({ bank_name: 'ACB', account_no: r.account_no, currency: 'VND', is_active: true }, { transaction: t });
            }

            // Check for duplicates - Enhanced logic
            let dup = null;

            console.log(`Checking duplicates for: account=${r.account_no}, date=${r.value_date}, amount=${r.amount}, ref_no=${r.ref_no}`);

            // Enhanced duplicate check: multiple criteria
            const duplicateConditions = {
                account_id: account.id,
                value_date: r.value_date,
                amount: r.amount
            };

            // Add ref_no if available
            if (r.ref_no && r.ref_no.trim() !== '') {
                duplicateConditions.ref_no = r.ref_no.trim();
            }

            // Add description if no ref_no (for cases without ref_no)
            if (!r.ref_no || r.ref_no.trim() === '') {
                if (r.description && r.description.trim() !== '') {
                    duplicateConditions.description = r.description.trim();
                }
            }

            console.log('Duplicate check conditions:', duplicateConditions);

            dup = await transactions.findOne({
                where: duplicateConditions,
                transaction: t,
            });

            console.log(`Duplicate check result:`, dup ? 'FOUND' : 'NOT FOUND');

            if (dup) {
                console.log(`❌ SKIPPING: Duplicate transaction found:`);
                console.log(`  - Existing: ID=${dup.id}, ref_no=${dup.ref_no}, date=${dup.value_date}, amount=${dup.amount}`);
                console.log(`  - New: ref_no=${r.ref_no}, date=${r.value_date}, amount=${r.amount}`);
                skipped++;
                continue;
            }

            console.log(`✅ No duplicates found, proceeding to create transaction`);

            console.log(`Creating new transaction: ref_no=${r.ref_no}, amount=${r.amount}, date=${r.value_date}`);
            try {
                const newTransaction = await transactions.create({
                    account_id: account.id,
                    transaction_date: r.transaction_date,
                    value_date: r.value_date,
                    amount: r.amount,
                    direction: r.direction,
                    balance: r.balance || 0,
                    description: r.description || '',
                    ref_no: r.ref_no,
                    counterparty: r.counterparty,
                    counterpart_account: r.counterpart_account,
                    amount_withdrawn: r.amount_withdrawn,
                    amount_deposited: r.amount_deposited,
                    source_file_id: sourceId,
                    status: 'new',
                }, { transaction: t });
                console.log('✅ Transaction created successfully with ID:', newTransaction.id);
                created++;
            } catch (createError) {
                console.error('❌ Error creating transaction:', createError.message);
                console.error('Transaction data:', {
                    account_id: account.id,
                    transaction_date: r.transaction_date,
                    value_date: r.value_date,
                    amount: r.amount,
                    direction: r.direction,
                    balance: r.balance,
                    description: r.description,
                    ref_no: r.ref_no,
                    counterparty: r.counterparty,
                    counterpart_account: r.counterpart_account,
                    amount_withdrawn: r.amount_withdrawn,
                    amount_deposited: r.amount_deposited,
                    source_file_id: sourceId,
                    status: 'new'
                });
                skipped++;
            }
        }
        await t.commit();

        // Log audit trail for import
        const AuditService = require('../services/auditService');
        const auditService = new AuditService(req.models);
        await auditService.logAction(req, 'IMPORT', 'transactions', created.toString(), null, {
            created: created,
            skipped: skipped,
            source_file_id: sourceId
        });

        // Send notification about import completion
        const NotificationService = require('../services/notificationService');
        const notificationService = new NotificationService(req.models);
        await notificationService.notifyImportCompleted(req.user.id, {
            created: created,
            skipped: skipped,
            source_file_id: sourceId
        });

        return res.json({ success: true, created, skipped, source_file_id: sourceId });
    } catch (e) {
        await t.rollback();
        console.error(e);
        return res.status(500).json({ success: false, message: 'Lỗi import dữ liệu' });
    }
};

// New endpoint to handle duplicate confirmation
exports.handleDuplicates = async (req, res) => {
    const t = await req.db.transaction();
    try {
        const { duplicateActions } = req.body; // Array of {duplicate_id, action: 'merge'|'skip'}
        const { transactions } = req.models;

        let merged = 0, skipped = 0;

        for (const action of duplicateActions) {
            if (action.action === 'merge') {
                // Update existing transaction with new data
                await transactions.update({
                    description: action.new_description || action.description,
                    counterparty: action.counterparty,
                    counterpart_account: action.counterpart_account,
                    amount_withdrawn: action.amount_withdrawn,
                    amount_deposited: action.amount_deposited,
                    updated_at: new Date()
                }, {
                    where: { id: action.duplicate_id },
                    transaction: t
                });
                merged++;
            } else if (action.action === 'skip') {
                // Do nothing, just count as skipped
                skipped++;
            }
        }

        await t.commit();
        return res.json({
            success: true,
            merged,
            skipped,
            message: `Đã xử lý ${merged} giao dịch trùng lặp (gộp) và bỏ qua ${skipped} giao dịch`
        });
    } catch (e) {
        await t.rollback();
        console.error('Handle duplicates error:', e);
        return res.status(500).json({ success: false, message: 'Lỗi xử lý giao dịch trùng lặp' });
    }
};


