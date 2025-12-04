-- Migration: Add missing columns to users table
-- Created: 2025-12-04
-- Description: Add employment_status and other HR-related columns to users table

-- Check if columns exist before adding (safe migration)
SET @dbname = DATABASE();
SET @tablename = 'users';

-- Add employment_status column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'employment_status'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `employment_status` ENUM(''probation'', ''active'', ''on_leave'', ''resigned'', ''terminated'') NOT NULL DEFAULT ''active'' AFTER `partner_id`',
    'SELECT ''Column employment_status already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add probation_end_date column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'probation_end_date'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `probation_end_date` DATE NULL AFTER `employment_status`',
    'SELECT ''Column probation_end_date already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add last_working_date column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'last_working_date'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `last_working_date` DATE NULL AFTER `probation_end_date`',
    'SELECT ''Column last_working_date already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add manager_id column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'manager_id'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `manager_id` INT NULL AFTER `last_working_date`',
    'SELECT ''Column manager_id already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add work_location column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'work_location'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `work_location` VARCHAR(255) NULL AFTER `manager_id`',
    'SELECT ''Column work_location already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add work_mode column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'work_mode'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `work_mode` ENUM(''onsite'', ''remote'', ''hybrid'') NULL DEFAULT ''onsite'' AFTER `work_location`',
    'SELECT ''Column work_mode already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add default_shift_id column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'default_shift_id'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `default_shift_id` INT NULL AFTER `work_mode`',
    'SELECT ''Column default_shift_id already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add date_of_birth column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'date_of_birth'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `date_of_birth` DATE NULL AFTER `default_shift_id`',
    'SELECT ''Column date_of_birth already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add gender column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'gender'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `gender` ENUM(''male'', ''female'', ''other'', ''undisclosed'') NULL DEFAULT ''undisclosed'' AFTER `date_of_birth`',
    'SELECT ''Column gender already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add national_id_number column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'national_id_number'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `national_id_number` VARCHAR(50) NULL AFTER `gender`',
    'SELECT ''Column national_id_number already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add national_id_issued_date column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'national_id_issued_date'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `national_id_issued_date` DATE NULL AFTER `national_id_number`',
    'SELECT ''Column national_id_issued_date already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add national_id_issued_place column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'national_id_issued_place'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `national_id_issued_place` VARCHAR(150) NULL AFTER `national_id_issued_date`',
    'SELECT ''Column national_id_issued_place already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add personal_email column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'personal_email'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `personal_email` VARCHAR(200) NULL AFTER `national_id_issued_place`',
    'SELECT ''Column personal_email already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add tax_code column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'tax_code'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `tax_code` VARCHAR(100) NULL AFTER `personal_email`',
    'SELECT ''Column tax_code already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add marital_status column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'marital_status'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `marital_status` ENUM(''single'', ''married'', ''other'') NULL DEFAULT ''single'' AFTER `tax_code`',
    'SELECT ''Column marital_status already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add insurance_number column
SET @column_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND COLUMN_NAME = 'insurance_number'
);

SET @sql = IF(@column_check = 0,
    'ALTER TABLE `users` ADD COLUMN `insurance_number` VARCHAR(100) NULL AFTER `marital_status`',
    'SELECT ''Column insurance_number already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add foreign key constraint for manager_id (if not exists)
SET @fk_check = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS 
    WHERE TABLE_SCHEMA = @dbname 
    AND TABLE_NAME = @tablename 
    AND CONSTRAINT_NAME = 'fk_users_manager'
);

SET @sql = IF(@fk_check = 0,
    'ALTER TABLE `users` ADD CONSTRAINT `fk_users_manager` FOREIGN KEY (`manager_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE',
    'SELECT ''Foreign key fk_users_manager already exists'' AS message'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Verification query
SELECT 
    'Migration completed successfully!' AS status,
    COUNT(*) AS total_columns
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'users';

-- Show all columns in users table
SELECT 
    COLUMN_NAME,
    COLUMN_TYPE,
    IS_NULLABLE,
    COLUMN_DEFAULT,
    COLUMN_KEY
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = DATABASE() 
AND TABLE_NAME = 'users'
ORDER BY ORDINAL_POSITION;
