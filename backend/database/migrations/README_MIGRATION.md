# Hướng dẫn chạy Database Migration

## Chuẩn bị

### 1. Backup Database (BẮT BUỘC!)

```bash
# Sử dụng mysqldump
mysqldump -u root -p your_database_name > backup_before_migration_$(date +%Y%m%d_%H%M%S).sql

# Hoặc sử dụng phpMyAdmin: Export > Quick > Go
```

### 2. Kiểm tra kết nối database

Đảm bảo XAMPP MySQL đang chạy và bạn có quyền ALTER TABLE.

## Cách chạy Migration

### Phương án 1: Sử dụng MySQL Command Line (Khuyến nghị)

```bash
# 1. Mở Command Prompt
# 2. Điều hướng đến thư mục XAMPP MySQL
cd C:\xampp\mysql\bin

# 3. Đăng nhập MySQL
mysql -u root -p

# 4. Chọn database
USE your_database_name;

# 5. Chạy migration script
source F:/HTN/backend/database/migrations/add-missing-user-columns.sql;

# 6. Kiểm tra kết quả
DESCRIBE users;
```

### Phương án 2: Sử dụng phpMyAdmin

1. Mở phpMyAdmin: http://localhost/phpmyadmin
2. Chọn database của bạn
3. Click tab "SQL"
4. Copy toàn bộ nội dung file `add-missing-user-columns.sql`
5. Paste vào SQL editor
6. Click "Go"
7. Kiểm tra kết quả trong tab "Structure" của bảng `users`

### Phương án 3: Sử dụng Node.js script

```bash
cd F:/HTN/backend
node -e "
const mysql = require('mysql2/promise');
const fs = require('fs');

async function runMigration() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'your_database_name',
        multipleStatements: true
    });
    
    const sql = fs.readFileSync('./database/migrations/add-missing-user-columns.sql', 'utf8');
    await connection.query(sql);
    console.log('Migration completed!');
    await connection.end();
}

runMigration().catch(console.error);
"
```

## Xác minh Migration thành công

### 1. Kiểm tra số lượng cột

```sql
SELECT COUNT(*) as total_columns
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'users';
```

**Kết quả mong đợi**: Ít nhất 36 cột (20 cột cũ + 16 cột mới)

### 2. Kiểm tra các cột mới

```sql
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
);
```

**Kết quả mong đợi**: 16 rows

### 3. Kiểm tra Foreign Key

```sql
SELECT 
    CONSTRAINT_NAME,
    COLUMN_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = DATABASE()
AND TABLE_NAME = 'users'
AND CONSTRAINT_NAME = 'fk_users_manager';
```

**Kết quả mong đợi**: 1 row với manager_id -> users(id)

## Test ứng dụng

### 1. Khởi động backend

```bash
cd F:/HTN/backend
npm start
```

### 2. Test login

Thử đăng nhập với `admin@example.com` - lỗi `employment_status` sẽ biến mất!

### 3. Kiểm tra các trang

- ✅ Trang chấm công: http://localhost:3000/hrms/attendance
- ✅ Trang người dùng: http://localhost:3000/users
- ✅ Dashboard: http://localhost:3000/

## Rollback (Nếu có vấn đề)

### Cách 1: Restore từ backup

```bash
mysql -u root -p your_database_name < backup_before_migration_YYYYMMDD_HHMMSS.sql
```

### Cách 2: Xóa các cột đã thêm

```sql
ALTER TABLE `users`
DROP COLUMN `employment_status`,
DROP COLUMN `probation_end_date`,
DROP COLUMN `last_working_date`,
DROP COLUMN `manager_id`,
DROP COLUMN `work_location`,
DROP COLUMN `work_mode`,
DROP COLUMN `default_shift_id`,
DROP COLUMN `date_of_birth`,
DROP COLUMN `gender`,
DROP COLUMN `national_id_number`,
DROP COLUMN `national_id_issued_date`,
DROP COLUMN `national_id_issued_place`,
DROP COLUMN `personal_email`,
DROP COLUMN `tax_code`,
DROP COLUMN `marital_status`,
DROP COLUMN `insurance_number`;

ALTER TABLE `users` DROP FOREIGN KEY `fk_users_manager`;
```

## Lưu ý quan trọng

⚠️ **Script này an toàn để chạy nhiều lần** - nó sẽ kiểm tra xem cột đã tồn tại chưa trước khi thêm.

✅ **Không cần lo lắng về dữ liệu hiện có** - các cột mới đều cho phép NULL hoặc có DEFAULT value.

🔒 **Đã backup chưa?** - Đừng bỏ qua bước backup!

## Troubleshooting

### Lỗi: "Access denied"
→ Chạy MySQL với quyền admin hoặc kiểm tra user/password

### Lỗi: "Table doesn't exist"
→ Kiểm tra tên database và đảm bảo đã chọn đúng database

### Lỗi: "Duplicate column name"
→ Cột đã tồn tại, script sẽ bỏ qua - không có vấn đề gì!

### Lỗi: "Cannot add foreign key constraint"
→ Có thể do bảng users chưa có primary key hoặc engine không phải InnoDB
