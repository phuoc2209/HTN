const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function runMigration() {
    console.log('🔄 Starting database migration...');

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'htn_cashflow',
        multipleStatements: true
    });

    console.log('✅ Connected to database');

    try {
        // Read SQL file
        const sqlFile = path.join(__dirname, 'migrations', 'add-missing-user-columns.sql');
        const sql = fs.readFileSync(sqlFile, 'utf8');

        console.log('📄 Executing migration script...');
        await connection.query(sql);

        console.log('✅ Migration completed successfully!');
        console.log('');
        console.log('Verifying columns...');

        // Verify
        const [rows] = await connection.query(`
            SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = 'users'
            AND COLUMN_NAME IN (
                'employment_status',
                'probation_end_date',
                'last_working_date',
                'manager_id',
                'work_location',
                'work_mode',
                'default_shift_id',
                'date_of_birth',
                'gender',
                'national_id_number',
                'national_id_issued_date',
                'national_id_issued_place',
                'personal_email',
                'tax_code',
                'marital_status',
                'insurance_number'
            )
        `);

        console.log(`✅ Found ${rows.length} new columns:`);
        rows.forEach(row => {
            console.log(`   - ${row.COLUMN_NAME} (${row.COLUMN_TYPE})`);
        });

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        throw error;
    } finally {
        await connection.end();
        console.log('');
        console.log('🔒 Database connection closed');
    }
}

// Run migration
runMigration()
    .then(() => {
        console.log('');
        console.log('🎉 All done! You can now restart your backend server.');
        process.exit(0);
    })
    .catch((error) => {
        console.error('');
        console.error('💥 Migration failed. Please check the error above.');
        process.exit(1);
    });
