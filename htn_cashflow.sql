-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Dec 04, 2025 at 05:13 AM
-- Server version: 8.2.0
-- PHP Version: 8.2.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `htn_cashflow`
--

-- --------------------------------------------------------

--
-- Table structure for table `accounts`
--

DROP TABLE IF EXISTS `accounts`;
CREATE TABLE IF NOT EXISTS `accounts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bank_name` varchar(255) NOT NULL,
  `account_no` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `currency` enum('VND','USD') DEFAULT 'VND',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `account_no` (`account_no`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `accounts`
--

INSERT INTO `accounts` (`id`, `bank_name`, `account_no`, `currency`, `is_active`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Vietcombank', '1234567890', 'VND', 1, '2025-09-01 05:00:00', '2025-09-01 05:00:00', NULL),
(2, 'Techcombank', '9876543210', 'VND', 1, '2025-09-01 05:15:00', '2025-09-01 05:15:00', NULL),
(3, 'HSBC', '1112223334', 'USD', 1, '2025-09-02 03:00:00', '2025-09-02 03:00:00', NULL),
(4, 'MB Bank', '5556667778', 'VND', 0, '2025-09-03 04:00:00', '2025-09-03 04:00:00', NULL),
(5, 'ACB', '1', 'VND', 1, '2025-09-20 06:47:24', '2025-09-20 06:47:24', NULL),
(6, 'ACB', '2', 'VND', 1, '2025-09-20 06:47:24', '2025-09-20 06:47:24', NULL),
(7, 'ACB', '3', 'VND', 1, '2025-09-20 06:47:24', '2025-09-20 06:47:24', NULL),
(8, 'ACB', '26826826898', 'VND', 1, '2025-09-24 04:39:20', '2025-09-24 04:39:20', NULL),
(9, 'ACB', 'DEFAULT_ACCOUNT', 'VND', 1, '2025-10-21 14:28:00', '2025-10-21 14:28:00', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `approvals`
--

DROP TABLE IF EXISTS `approvals`;
CREATE TABLE IF NOT EXISTS `approvals` (
  `id` int NOT NULL AUTO_INCREMENT,
  `transaction_id` int NOT NULL,
  `approver_user_id` int NOT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `note` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `transaction_id` (`transaction_id`),
  KEY `approver_user_id` (`approver_user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `approvals`
--

INSERT INTO `approvals` (`id`, `transaction_id`, `approver_user_id`, `status`, `note`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'pending', 'Chờ phê duyệt doanh thu', '2025-09-01 13:00:00', '2025-09-01 13:00:00'),
(2, 2, 2, 'approved', 'Chi phí đã được duyệt', '2025-09-02 07:00:00', '2025-09-02 07:00:00'),
(3, 3, 1, 'rejected', 'Cần kiểm tra lại hợp đồng', '2025-09-03 08:00:00', '2025-09-03 08:00:00'),
(4, 56, 1, 'pending', NULL, '2025-10-21 16:59:32', '2025-10-21 16:59:32');

-- --------------------------------------------------------

--
-- Table structure for table `attachments`
--

DROP TABLE IF EXISTS `attachments`;
CREATE TABLE IF NOT EXISTS `attachments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `file_name` varchar(200) NOT NULL,
  `file_path` varchar(200) NOT NULL,
  `storage_type` enum('local','s3','minio','sharepoint') DEFAULT 'local',
  `storage_url` varchar(255) DEFAULT NULL,
  `transaction_id` int DEFAULT NULL,
  `project_id` int DEFAULT NULL,
  `uploaded_by` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `transaction_id` (`transaction_id`),
  KEY `project_id` (`project_id`),
  KEY `uploaded_by` (`uploaded_by`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `attachments`
--

INSERT INTO `attachments` (`id`, `file_name`, `file_path`, `storage_type`, `storage_url`, `transaction_id`, `project_id`, `uploaded_by`, `created_at`, `deleted_at`) VALUES
(1, 'contract_con001.pdf', '/uploads/contracts/con001.pdf', 'local', NULL, 1, 1, 1, '2025-09-01 13:10:00', NULL),
(2, 'invoice_inv002.pdf', '/uploads/invoices/inv002.pdf', 's3', 'https://s3.example.com/inv002.pdf', 2, 2, 2, '2025-09-02 07:10:00', NULL),
(3, 'report_prj003.pdf', '/uploads/reports/prj003.pdf', 'minio', 'https://minio.example.com/prj003.pdf', NULL, 3, 3, '2025-09-03 08:10:00', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `attendance_adjustment_requests`
--

DROP TABLE IF EXISTS `attendance_adjustment_requests`;
CREATE TABLE IF NOT EXISTS `attendance_adjustment_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `date` date NOT NULL,
  `request_type` enum('checkin','checkout','both','full_day') COLLATE utf8mb4_unicode_ci DEFAULT 'both',
  `original_checkin` time DEFAULT NULL,
  `original_checkout` time DEFAULT NULL,
  `requested_checkin` time DEFAULT NULL,
  `requested_checkout` time DEFAULT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `attachment_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `approved_by` int DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `rejected_by` int DEFAULT NULL,
  `rejected_at` datetime DEFAULT NULL,
  `rejection_reason` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_date` (`user_id`,`date`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  KEY `fk_adjustment_approver` (`approved_by`),
  KEY `fk_adjustment_rejecter` (`rejected_by`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `attendance_adjustment_requests`
--

INSERT INTO `attendance_adjustment_requests` (`id`, `user_id`, `date`, `request_type`, `original_checkin`, `original_checkout`, `requested_checkin`, `requested_checkout`, `reason`, `attachment_url`, `status`, `approved_by`, `approved_at`, `rejected_by`, `rejected_at`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 1, '2025-11-13', 'both', '03:18:28', NULL, NULL, NULL, 'drgr', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-11-29 14:12:07', '2025-11-29 14:12:07'),
(2, 1, '2025-11-13', 'both', '03:18:28', NULL, NULL, NULL, 'drgr', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-11-29 14:12:20', '2025-11-29 14:12:20'),
(3, 1, '2025-11-13', 'both', '03:18:28', NULL, NULL, NULL, 'svsvd', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-11-29 15:32:26', '2025-11-29 15:32:26'),
(4, 1, '2025-11-29', 'both', '10:16:49', '19:01:27', NULL, NULL, 'cuvhm', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-11-29 15:43:02', '2025-11-29 15:43:02'),
(5, 1, '2025-11-29', 'both', '10:16:49', '19:01:27', NULL, NULL, 'gjg', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-11-29 15:44:21', '2025-11-29 15:44:21'),
(6, 1, '2025-11-29', 'both', '10:16:49', '19:01:27', NULL, NULL, 'chjmg', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-11-29 15:46:19', '2025-11-29 15:46:19'),
(7, 1, '2025-11-29', 'both', '10:16:49', '19:01:27', NULL, NULL, 'sàwfqwf', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-11-29 15:54:21', '2025-11-29 15:54:21'),
(8, 1, '2025-11-29', 'both', '10:16:49', '19:01:27', '10:00:00', '20:00:00', 'fbdfbds', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-11-29 15:59:51', '2025-11-29 15:59:51'),
(9, 1, '2025-11-29', 'both', '10:16:49', '19:01:27', '10:01:00', '20:04:00', 'bsdbsb', NULL, 'pending', NULL, NULL, NULL, NULL, NULL, '2025-11-29 16:01:13', '2025-11-29 16:01:13');

-- --------------------------------------------------------

--
-- Table structure for table `attendance_corrections`
--

DROP TABLE IF EXISTS `attendance_corrections`;
CREATE TABLE IF NOT EXISTS `attendance_corrections` (
  `id` int NOT NULL AUTO_INCREMENT,
  `attendance_record_id` int NOT NULL,
  `user_id` int NOT NULL,
  `correction_type` enum('checkin','checkout','both','status','hours') COLLATE utf8mb4_general_ci NOT NULL,
  `old_checkin_time` time DEFAULT NULL,
  `new_checkin_time` time DEFAULT NULL,
  `old_checkout_time` time DEFAULT NULL,
  `new_checkout_time` time DEFAULT NULL,
  `old_status` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `new_status` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `reason` text COLLATE utf8mb4_general_ci NOT NULL,
  `attachment_url` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_general_ci DEFAULT 'pending',
  `approver_id` int DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_corrections_attendance` (`attendance_record_id`),
  KEY `idx_corrections_user` (`user_id`),
  KEY `idx_corrections_status` (`status`),
  KEY `fk_corrections_approver` (`approver_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `attendance_corrections`
--

INSERT INTO `attendance_corrections` (`id`, `attendance_record_id`, `user_id`, `correction_type`, `old_checkin_time`, `new_checkin_time`, `old_checkout_time`, `new_checkout_time`, `old_status`, `new_status`, `reason`, `attachment_url`, `status`, `approver_id`, `approved_at`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'checkin', '16:57:00', '09:00:00', NULL, NULL, NULL, NULL, 'Lỗi check-in do hệ thống', 'https://example.com/correction1.pdf', 'approved', 2, '2025-11-01 03:00:00', NULL, '2025-11-01 02:00:00', '2025-11-01 03:00:00'),
(2, 2, 2, 'checkout', NULL, NULL, '17:05:00', '18:00:00', NULL, NULL, 'Quên check-out', NULL, 'pending', NULL, NULL, NULL, '2025-11-02 01:00:00', '2025-11-02 01:00:00'),
(3, 3, 3, 'both', '08:15:00', '08:00:00', '17:30:00', '17:00:00', NULL, NULL, 'Sai giờ do kẹt xe', 'https://example.com/correction3.jpg', 'rejected', 1, NULL, 'Không đủ chứng cứ', '2025-11-03 02:00:00', '2025-11-03 03:00:00'),
(4, 4, 10, 'status', NULL, NULL, NULL, NULL, 'present', 'leave', 'Nghỉ phép đột xuất', NULL, 'approved', 1, '2025-11-04 04:00:00', NULL, '2025-11-04 03:00:00', '2025-11-04 04:00:00'),
(5, 5, 11, 'hours', NULL, NULL, NULL, NULL, NULL, NULL, 'Điều chỉnh giờ làm', 'https://example.com/correction5.pdf', 'pending', NULL, NULL, NULL, '2025-11-05 05:00:00', '2025-11-05 05:00:00'),
(6, 6, 12, 'checkin', '13:00:00', '12:45:00', NULL, NULL, NULL, NULL, 'Sai giờ check-in', NULL, 'approved', 2, '2025-11-06 06:00:00', NULL, '2025-11-06 05:00:00', '2025-11-06 06:00:00'),
(7, 7, 13, 'checkout', NULL, NULL, '17:00:00', '18:00:00', NULL, NULL, 'Làm thêm giờ', 'https://example.com/correction7.jpg', 'rejected', 1, NULL, 'Không phê duyệt', '2025-11-07 07:00:00', '2025-11-07 08:00:00'),
(8, 8, 14, 'status', NULL, NULL, NULL, NULL, 'present', 'absent', 'Ốm đột xuất', NULL, 'pending', NULL, NULL, NULL, '2025-11-08 08:00:00', '2025-11-08 08:00:00'),
(9, 9, 15, 'both', '09:00:00', '08:30:00', '18:00:00', '19:00:00', NULL, NULL, 'Điều chỉnh ca làm', 'https://example.com/correction9.pdf', 'approved', 2, '2025-11-09 09:00:00', NULL, '2025-11-09 08:00:00', '2025-11-09 09:00:00'),
(10, 10, 16, 'hours', NULL, NULL, NULL, NULL, NULL, NULL, 'Tăng ca', NULL, 'rejected', 1, NULL, 'Vượt giới hạn', '2025-11-10 10:00:00', '2025-11-10 11:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `attendance_records`
--

DROP TABLE IF EXISTS `attendance_records`;
CREATE TABLE IF NOT EXISTS `attendance_records` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `date` date NOT NULL,
  `checkin_time` time DEFAULT NULL,
  `checkout_time` time DEFAULT NULL,
  `location` json DEFAULT NULL COMMENT 'Vị trí check-in/out {lat, lng}',
  `device_type` enum('web','mobile','biometric','qr','rfid') COLLATE utf8mb4_general_ci DEFAULT 'web',
  `work_hours` decimal(4,2) DEFAULT '0.00',
  `overtime_hours` decimal(4,2) DEFAULT '0.00',
  `status` enum('present','absent','leave','late','early') COLLATE utf8mb4_general_ci DEFAULT 'absent',
  `note` text COLLATE utf8mb4_general_ci,
  `ot_limit_check` tinyint(1) DEFAULT '0',
  `shift_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_date` (`user_id`,`date`),
  KEY `date` (`date`),
  KEY `status` (`status`),
  KEY `shift_id` (`shift_id`),
  KEY `idx_attendance_user_date` (`user_id`,`date`),
  KEY `idx_attendance_status_date` (`status`,`date`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `attendance_records`
--

INSERT INTO `attendance_records` (`id`, `user_id`, `date`, `checkin_time`, `checkout_time`, `location`, `device_type`, `work_hours`, `overtime_hours`, `status`, `note`, `ot_limit_check`, `shift_id`, `created_at`, `updated_at`) VALUES
(1, 1, '2025-10-28', '16:57:00', '16:57:03', NULL, 'web', 0.00, 0.00, 'present', '', 0, NULL, '2025-10-28 09:57:00', '2025-10-28 09:57:03'),
(2, 2, '2025-10-28', '08:05:00', '17:05:00', '{\"lat\": 10.762622, \"lng\": 106.660172}', 'mobile', 8.00, 0.00, 'present', 'Làm việc bình thường', 0, 1, '2025-11-01 17:15:38', '2025-11-01 17:15:38'),
(3, 3, '2025-10-29', '08:15:00', '17:30:00', '{\"lat\": 10.762622, \"lng\": 106.660172}', 'web', 8.25, 0.25, 'late', 'Muộn do kẹt xe', 0, 1, '2025-11-01 17:15:38', '2025-11-01 17:15:38'),
(4, 10, '2025-10-30', '08:00:00', '18:00:00', '{\"lat\": 10.762622, \"lng\": 106.660172}', 'biometric', 9.00, 1.00, 'present', 'Tăng ca dự án', 1, 1, '2025-11-01 17:15:38', '2025-11-01 17:15:38'),
(5, 11, '2025-10-31', NULL, NULL, NULL, 'web', 0.00, 0.00, 'absent', 'Nghỉ không phép', 0, NULL, '2025-11-01 17:15:38', '2025-11-01 17:15:38'),
(6, 12, '2025-11-01', '13:00:00', '22:00:00', '{\"lat\": 10.762622, \"lng\": 106.660172}', 'qr', 8.00, 0.00, 'present', 'Ca chiều', 0, 2, '2025-11-01 17:15:38', '2025-11-01 17:15:38'),
(7, 13, '2025-11-02', '09:00:00', '17:00:00', '{\"lat\": 10.762622, \"lng\": 106.660172}', 'mobile', 7.00, 0.00, 'early', 'Rời sớm do việc cá nhân', 0, 3, '2025-11-01 17:15:38', '2025-11-01 17:15:38'),
(8, 14, '2025-10-28', '22:00:00', '06:00:00', '{\"lat\": 10.762622, \"lng\": 106.660172}', 'web', 8.00, 0.00, 'present', 'Ca đêm', 0, 4, '2025-11-01 17:15:38', '2025-11-01 17:15:38'),
(9, 15, '2025-10-29', '09:00:00', '18:00:00', '{\"lat\": 10.762622, \"lng\": 106.660172}', 'rfid', 8.00, 0.00, 'present', 'Ca cuối tuần', 0, 5, '2025-11-01 17:15:38', '2025-11-01 17:15:38'),
(10, 16, '2025-10-30', '08:00:00', '17:00:00', '{\"lat\": 10.762622, \"lng\": 106.660172}', 'biometric', 8.00, 0.00, 'present', '', 0, 1, '2025-11-01 17:15:38', '2025-11-01 17:15:38'),
(11, 1, '2025-11-01', '00:26:46', NULL, '\"scasca\"', 'web', 3.00, 0.00, 'present', 'câcs', 0, NULL, '2025-11-01 17:26:46', '2025-11-22 16:50:29'),
(12, 1, '2025-11-07', '12:27:18', '12:31:28', NULL, 'web', 7.00, 0.00, 'present', '', 0, NULL, '2025-11-07 05:27:18', '2025-11-22 16:50:40'),
(13, 1, '2025-11-13', '03:18:28', NULL, '\"\"', 'web', 5.00, 0.00, 'present', '', 0, NULL, '2025-11-13 20:18:28', '2025-11-22 16:50:52'),
(14, 1, '2025-11-22', '23:41:26', NULL, '\"\"', 'web', 0.00, 0.00, 'present', '', 0, NULL, '2025-11-22 16:41:26', '2025-11-22 16:41:26'),
(15, 1, '2025-11-23', '15:07:41', '15:23:55', '\"\"', 'web', 0.27, 0.00, 'present', '', 0, NULL, '2025-11-23 08:07:41', '2025-11-23 08:23:55'),
(16, 1, '2025-11-28', '23:38:28', NULL, '\"\"', 'web', 0.00, 0.00, 'present', '', 0, NULL, '2025-11-28 16:38:28', '2025-11-28 16:38:28'),
(17, 1, '2025-11-29', '10:16:49', '19:01:27', '\"\"', 'web', 8.74, 0.74, 'present', '', 0, NULL, '2025-11-29 03:16:49', '2025-11-29 12:01:27');

-- --------------------------------------------------------

--
-- Table structure for table `attendance_settings`
--

DROP TABLE IF EXISTS `attendance_settings`;
CREATE TABLE IF NOT EXISTS `attendance_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `setting_value` text COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `setting_key` (`setting_key`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `attendance_settings`
--

INSERT INTO `attendance_settings` (`id`, `setting_key`, `setting_value`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'daily_overtime_limit', '4', 'Giới hạn tăng ca hàng ngày (giờ)', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(2, 'monthly_overtime_limit', '40', 'Giới hạn tăng ca hàng tháng (giờ)', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(3, 'annual_overtime_limit', '200', 'Giới hạn tăng ca hàng năm (giờ)', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(4, 'standard_work_hours', '8', 'Số giờ làm việc tiêu chuẩn mỗi ngày', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(5, 'grace_period_default', '15', 'Thời gian gia hạn mặc định (phút)', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(6, 'geofencing_enabled', 'true', 'Bật/tắt kiểm tra vị trí', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(7, 'company_latitude', '10.762622', 'Vĩ độ công ty', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(8, 'company_longitude', '106.660172', 'Kinh độ công ty', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(9, 'geofencing_radius', '0.01', 'Bán kính cho phép (km)', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(10, 'overtime_rate', '1.5', 'Hệ số tính lương tăng ca', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(11, 'social_insurance_rate', '0.08', 'Tỷ lệ bảo hiểm xã hội', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(12, 'health_insurance_rate', '0.015', 'Tỷ lệ bảo hiểm y tế', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(13, 'unemployment_insurance_rate', '0.01', 'Tỷ lệ bảo hiểm thất nghiệp', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44'),
(14, 'personal_deduction', '11000000', 'Giảm trừ gia cảnh (VND)', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44');

-- --------------------------------------------------------

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `action` varchar(200) NOT NULL,
  `object_type` varchar(100) NOT NULL,
  `object_id` int NOT NULL,
  `before_json` json DEFAULT NULL,
  `after_json` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `idx_audit_logs_object` (`object_type`,`object_id`)
) ENGINE=InnoDB AUTO_INCREMENT=81 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `object_type`, `object_id`, `before_json`, `after_json`, `created_at`) VALUES
(63, 1, 'UPDATE', 'users', 3, '{\"id\": 3, \"name\": \"Le Van PM\", \"role\": [\"project_manager\"], \"email\": \"pm@example.com\", \"phone\": \"0903456789\", \"status\": \"active\", \"address\": \"Đà Nẵng\", \"password\": \"$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.\", \"position\": \"Project Manager\", \"hire_date\": \"2024-03-01\", \"created_at\": \"2025-09-19T05:17:31.000Z\", \"deleted_at\": null, \"partner_id\": null, \"updated_at\": \"2025-10-26T16:35:45.000Z\", \"base_salary\": \"18000000.00\", \"bank_account\": null, \"department_id\": 3, \"employee_code\": \"PM001\", \"emergency_phone\": null, \"emergency_contact\": null}', '{\"name\": \"Le Van PM\", \"role\": [\"project_manager\", \"accountant\"], \"email\": \"pm@example.com\", \"status\": \"active\", \"partner_id\": \"\"}', '2025-11-07 05:32:57'),
(64, 1, 'IMPORT', 'transactions', 1, NULL, '{\"created\": 1, \"skipped\": 15, \"source_file_id\": \"1762493649638-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', '2025-11-07 05:34:09'),
(65, 1, 'CREATE', 'transactions', 0, NULL, '{}', '2025-11-07 05:34:09'),
(66, 1, 'IMPORT', 'transactions', 0, NULL, '{\"created\": 0, \"skipped\": 16, \"source_file_id\": \"1762493971656-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', '2025-11-07 05:39:31'),
(67, 1, 'CREATE', 'transactions', 0, NULL, '{}', '2025-11-07 05:39:31'),
(68, 1, 'ASSIGN', 'transactions', 30, NULL, '{\"ids\": [30, 23], \"project_id\": 2, \"category_id\": null}', '2025-11-07 05:40:00'),
(69, 1, 'ASSIGN', 'transactions', 0, NULL, '{\"ids\": [30, 23], \"project_id\": 2}', '2025-11-07 05:40:00'),
(70, 1, 'UPDATE', 'users', 10, '{\"id\": 10, \"name\": \"Nguyen Thi HR Manager\", \"role\": [\"hr\"], \"email\": \"hr@example.com\", \"phone\": \"0901234567\", \"status\": \"active\", \"address\": \"Hà Nội\", \"password\": \"$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.\", \"position\": \"HR Manager\", \"hire_date\": \"2024-01-15\", \"created_at\": \"2025-10-26T16:35:45.000Z\", \"deleted_at\": null, \"partner_id\": null, \"updated_at\": \"2025-10-26T16:35:45.000Z\", \"base_salary\": \"16000000.00\", \"bank_account\": \"1234567890\", \"department_id\": 1, \"employee_code\": \"HR001\", \"emergency_phone\": \"0907654321\", \"emergency_contact\": \"Nguyễn Văn A\"}', '{\"name\": \"Nguyen Thi HR Manager\", \"role\": [\"hr\", \"project_manager\", \"accountant\"], \"email\": \"hr@example.com\", \"status\": \"active\", \"partner_id\": \"\"}', '2025-11-07 05:50:23'),
(71, 1, 'IMPORT', 'transactions', 0, NULL, '{\"created\": 0, \"skipped\": 16, \"source_file_id\": \"1762494751437-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', '2025-11-07 05:52:31'),
(72, 1, 'CREATE', 'transactions', 0, NULL, '{}', '2025-11-07 05:52:31'),
(73, 1, 'ASSIGN', 'transactions', 22, NULL, '{\"ids\": [22, 21], \"project_id\": 2, \"category_id\": null}', '2025-11-07 05:52:49'),
(74, 1, 'ASSIGN', 'transactions', 0, NULL, '{\"ids\": [22, 21], \"project_id\": 2}', '2025-11-07 05:52:49'),
(75, 1, 'UNASSIGN', 'transactions', 48, NULL, '{\"project_id\": 4, \"transaction_id\": 48}', '2025-11-22 17:00:53'),
(76, 1, 'CREATE', 'transactions', 0, NULL, '{\"project_id\": 4, \"transaction_id\": 48}', '2025-11-22 17:00:53'),
(77, 1, 'IMPORT', 'transactions', 1, NULL, '{\"created\": 1, \"skipped\": 15, \"source_file_id\": \"1763881220630-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', '2025-11-23 07:00:20'),
(78, 1, 'CREATE', 'transactions', 0, NULL, '{}', '2025-11-23 07:00:20'),
(79, 1, 'ASSIGN', 'transactions', 30, NULL, '{\"ids\": [30, 84], \"project_id\": 3, \"category_id\": null}', '2025-11-23 08:00:34'),
(80, 1, 'ASSIGN', 'transactions', 0, NULL, '{\"ids\": [30, 84], \"project_id\": 3}', '2025-11-23 08:00:34');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
CREATE TABLE IF NOT EXISTS `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `name` varchar(200) NOT NULL,
  `type` enum('income','expense') NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `code`, `name`, `type`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'REV001', 'Doanh thu bán hàng', 'income', '2025-09-01 06:00:00', '2025-09-01 06:00:00', NULL),
(2, 'EXP001', 'Chi phí văn phòng', 'expense', '2025-09-01 06:05:00', '2025-09-01 06:05:00', NULL),
(3, 'REV002', 'Doanh thu dịch vụ', 'income', '2025-09-02 01:00:00', '2025-09-02 01:00:00', NULL),
(4, 'EXP002', 'Chi phí nhân sự', 'expense', '2025-09-02 01:10:00', '2025-09-02 01:10:00', NULL),
(5, 'EXP003', 'Chi phí marketing', 'expense', '2025-09-03 02:00:00', '2025-09-03 02:00:00', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `compliance_violations`
--

DROP TABLE IF EXISTS `compliance_violations`;
CREATE TABLE IF NOT EXISTS `compliance_violations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `type` enum('DAILY_OVERTIME','MONTHLY_OVERTIME','ANNUAL_OVERTIME','ABSENT_WITHOUT_LEAVE','MINIMUM_REST','MAX_CONSECUTIVE_DAYS') COLLATE utf8mb4_general_ci NOT NULL,
  `severity` enum('LOW','MEDIUM','HIGH','CRITICAL') COLLATE utf8mb4_general_ci NOT NULL,
  `message` text COLLATE utf8mb4_general_ci NOT NULL,
  `details` json DEFAULT NULL COMMENT 'Chi tiết vi phạm',
  `date` date NOT NULL,
  `month` int DEFAULT NULL,
  `year` int DEFAULT NULL,
  `is_resolved` tinyint(1) DEFAULT '0',
  `resolved_at` timestamp NULL DEFAULT NULL,
  `resolved_by` int DEFAULT NULL,
  `resolution_notes` text COLLATE utf8mb4_general_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `type` (`type`),
  KEY `severity` (`severity`),
  KEY `date` (`date`),
  KEY `month_year` (`month`,`year`),
  KEY `is_resolved` (`is_resolved`),
  KEY `fk_compliance_resolver` (`resolved_by`),
  KEY `idx_compliance_user_type` (`user_id`,`type`),
  KEY `idx_compliance_severity` (`severity`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `compliance_violations`
--

INSERT INTO `compliance_violations` (`id`, `user_id`, `type`, `severity`, `message`, `details`, `date`, `month`, `year`, `is_resolved`, `resolved_at`, `resolved_by`, `resolution_notes`, `created_at`, `updated_at`) VALUES
(1, 11, 'DAILY_OVERTIME', 'MEDIUM', 'Vượt giới hạn tăng ca hàng ngày (hơn 4 giờ)', '{\"overtime_hours\": 5.5}', '2025-10-30', 10, 2025, 0, NULL, NULL, NULL, '2025-11-01 17:15:48', '2025-11-01 17:15:48'),
(2, 12, 'ABSENT_WITHOUT_LEAVE', 'HIGH', 'Vắng mặt không phép', '{\"days_absent\": 1}', '2025-10-31', 10, 2025, 1, '2025-11-02 03:00:00', 1, 'Đã cảnh cáo và trừ lương', '2025-11-01 17:15:48', '2025-11-01 17:15:48'),
(3, 13, 'MONTHLY_OVERTIME', 'LOW', 'Vượt giới hạn tăng ca hàng tháng (hơn 40 giờ)', '{\"monthly_overtime\": 45}', '0000-00-00', 10, 2025, 0, NULL, NULL, NULL, '2025-11-01 17:15:48', '2025-11-01 17:15:48'),
(4, 14, 'MAX_CONSECUTIVE_DAYS', 'CRITICAL', 'Làm việc liên tục quá 7 ngày mà không nghỉ', '{\"consecutive_days\": 8}', '2025-11-02', 11, 2025, 0, NULL, NULL, NULL, '2025-11-01 17:15:48', '2025-11-01 17:15:48');

-- --------------------------------------------------------

--
-- Table structure for table `contracts`
--

DROP TABLE IF EXISTS `contracts`;
CREATE TABLE IF NOT EXISTS `contracts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `number` varchar(100) NOT NULL,
  `sign_date` date DEFAULT NULL,
  `value` decimal(18,2) DEFAULT NULL,
  `vat_percentage` decimal(5,2) DEFAULT '10.00',
  `project_id` int DEFAULT NULL,
  `partner_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `number` (`number`),
  KEY `project_id` (`project_id`),
  KEY `partner_id` (`partner_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `contracts`
--

INSERT INTO `contracts` (`id`, `number`, `sign_date`, `value`, `vat_percentage`, `project_id`, `partner_id`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'CON001', '2025-01-15', 1000000000.00, 10.00, 1, 1, '2025-09-01 10:00:00', '2025-09-01 10:00:00', NULL),
(2, 'CON002', '2025-02-01', 500000000.00, 10.00, 2, 2, '2025-09-02 04:00:00', '2025-09-02 04:00:00', NULL),
(3, 'CON003', '2025-03-01', 2000000000.00, 8.00, 3, 3, '2025-09-03 05:00:00', '2025-09-03 05:00:00', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
CREATE TABLE IF NOT EXISTS `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `parent_department_id` int DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `department_code` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `cost_center` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `manager_user_id` int DEFAULT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `manager_user_id` (`manager_user_id`),
  KEY `fk_parent_department` (`parent_department_id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `departments`
--

INSERT INTO `departments` (`id`, `parent_department_id`, `name`, `department_code`, `cost_center`, `manager_user_id`, `description`, `is_active`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, NULL, 'Phòng Nhân sự', NULL, NULL, 1, 'Quản lý nhân sự và chấm công', 1, '2025-10-26 15:35:44', '2025-10-26 16:35:45', NULL),
(2, NULL, 'Phòng Kế toán', NULL, NULL, 2, 'Quản lý tài chính và lương', 1, '2025-10-26 15:35:44', '2025-10-26 16:35:45', NULL),
(3, NULL, 'Phòng IT', NULL, NULL, 3, 'Phát triển phần mềm và hệ thống', 1, '2025-10-26 15:35:44', '2025-10-26 16:35:45', NULL),
(4, NULL, 'Phòng Kinh doanh', NULL, NULL, NULL, 'Bán hàng và marketing', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44', NULL),
(5, NULL, 'Phòng Hành chính', NULL, NULL, NULL, 'Quản lý hành chính tổng hợp', 1, '2025-10-26 15:35:44', '2025-10-26 15:35:44', NULL),
(6, NULL, 'Phòng Marketing', NULL, NULL, 11, 'Quản lý chiến dịch marketing và quảng cáo', 1, '2025-11-01 17:13:19', '2025-11-01 17:13:19', NULL),
(7, NULL, 'Phòng R&D', NULL, NULL, 3, 'Nghiên cứu và phát triển sản phẩm', 1, '2025-11-01 17:13:19', '2025-11-01 17:13:19', NULL),
(8, NULL, 'Phòng Marketing', NULL, NULL, 11, 'Quản lý chiến dịch marketing và quảng cáo', 1, '2025-11-01 17:14:33', '2025-11-01 17:14:33', NULL),
(9, NULL, 'Phòng R&D', NULL, NULL, 3, 'Nghiên cứu và phát triển sản phẩm', 1, '2025-11-01 17:14:33', '2025-11-01 17:14:33', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `devices`
--

DROP TABLE IF EXISTS `devices`;
CREATE TABLE IF NOT EXISTS `devices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `device_name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `device_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `serial_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `assigned_to` int DEFAULT NULL,
  `license` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_assigned` (`assigned_to`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `devices`
--

INSERT INTO `devices` (`id`, `device_name`, `device_type`, `serial_number`, `assigned_to`, `license`, `notes`, `created_at`, `updated_at`) VALUES
(1, 'ẻgre', 'ẻgerg', '232235235', NULL, NULL, NULL, '2025-11-29 23:46:04', '2025-11-29 23:46:04');

-- --------------------------------------------------------

--
-- Table structure for table `disciplinary_actions`
--

DROP TABLE IF EXISTS `disciplinary_actions`;
CREATE TABLE IF NOT EXISTS `disciplinary_actions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `action_type` enum('verbal_warning','written_warning','suspension','termination','other') COLLATE utf8mb4_general_ci NOT NULL,
  `violation_type` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci NOT NULL,
  `reason` text COLLATE utf8mb4_general_ci,
  `action_date` date NOT NULL,
  `severity` enum('low','medium','high','critical') COLLATE utf8mb4_general_ci DEFAULT 'medium',
  `consequences` text COLLATE utf8mb4_general_ci,
  `issued_by` int NOT NULL,
  `acknowledged_by_employee` tinyint(1) DEFAULT '0',
  `acknowledged_at` timestamp NULL DEFAULT NULL,
  `appeal_notes` text COLLATE utf8mb4_general_ci,
  `attachment_url` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `impact_on_salary` tinyint(1) DEFAULT '1' COMMENT 'Có ảnh hưởng đến lương không',
  `penalty_amount` decimal(12,2) DEFAULT '0.00' COMMENT 'Số tiền phạt',
  `applied_to_payroll` tinyint(1) DEFAULT '0' COMMENT 'Đã áp dụng vào lương chưa',
  `payroll_record_id` int DEFAULT NULL COMMENT 'ID bảng lương đã áp dụng',
  PRIMARY KEY (`id`),
  KEY `idx_disciplinary_user` (`user_id`),
  KEY `idx_disciplinary_date` (`action_date`),
  KEY `fk_disciplinary_issuer` (`issued_by`),
  KEY `payroll_record_id` (`payroll_record_id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `disciplinary_actions`
--

INSERT INTO `disciplinary_actions` (`id`, `user_id`, `action_type`, `violation_type`, `description`, `reason`, `action_date`, `severity`, `consequences`, `issued_by`, `acknowledged_by_employee`, `acknowledged_at`, `appeal_notes`, `attachment_url`, `created_at`, `updated_at`, `impact_on_salary`, `penalty_amount`, `applied_to_payroll`, `payroll_record_id`) VALUES
(11, 2, 'verbal_warning', 'Late arrival', 'Đi muộn 5 lần trong tháng 10', NULL, '2025-10-08', 'low', 'Cảnh cáo miệng', 1, 1, '2025-10-09 02:00:00', NULL, NULL, '2025-10-08 03:00:00', '2025-10-09 02:00:00', 1, 0.00, 0, NULL),
(12, 3, 'written_warning', 'Absent without leave', 'Vắng mặt không phép ngày 2025-10-15', NULL, '2025-10-16', 'medium', 'Cảnh cáo bằng văn bản + trừ 1 ngày lương', 1, 1, '2025-10-17 07:00:00', 'Xin xem xét lại vì lý do gia đình', NULL, '2025-10-16 04:00:00', '2025-10-17 07:00:00', 1, 0.00, 0, NULL),
(13, 10, 'written_warning', 'Poor performance', 'Không đạt KPI quý 3/2025', NULL, '2025-10-20', 'medium', 'Yêu cầu cải thiện trong 30 ngày', 3, 0, NULL, NULL, 'https://example.com/warning_kpi.pdf', '2025-10-20 08:00:00', '2025-10-20 08:00:00', 1, 0.00, 0, NULL),
(14, 11, 'suspension', 'Policy violation', 'Sử dụng tài sản công ty trái phép', NULL, '2025-10-25', 'high', 'Nghỉ không lương 3 ngày', 1, 1, '2025-10-26 03:00:00', NULL, NULL, '2025-10-25 02:00:00', '2025-10-26 03:00:00', 1, 0.00, 0, NULL),
(15, 12, 'verbal_warning', 'Dress code violation', 'Mặc quần jeans vào thứ 2', NULL, '2025-11-01', 'low', 'Nhắc nhở', 2, 1, '2025-11-01 04:30:00', NULL, NULL, '2025-11-01 04:00:00', '2025-11-01 04:30:00', 1, 0.00, 0, NULL),
(16, 13, 'written_warning', 'Data security breach', 'Gửi file mật qua email cá nhân', NULL, '2025-11-05', 'high', 'Cảnh cáo + đào tạo lại bảo mật', 1, 0, NULL, 'Đã nhận thức sai sót', 'https://example.com/security_warning.pdf', '2025-11-05 07:00:00', '2025-11-05 07:00:00', 1, 0.00, 0, NULL),
(17, 14, 'other', 'Insubordination', 'Không thực hiện nhiệm vụ được giao', NULL, '2025-11-10', 'medium', 'Yêu cầu giải trình bằng văn bản', 3, 1, '2025-11-11 09:00:00', NULL, NULL, '2025-11-10 06:00:00', '2025-11-11 09:00:00', 1, 0.00, 0, NULL),
(18, 15, 'verbal_warning', 'Late submission', 'Nộp báo cáo muộn 2 ngày', NULL, '2025-11-12', 'low', 'Nhắc nhở lần 1', 2, 1, '2025-11-12 10:00:00', NULL, NULL, '2025-11-12 09:30:00', '2025-11-12 10:00:00', 1, 0.00, 0, NULL),
(19, 4, 'written_warning', 'Harassment complaint', 'Có đơn khiếu nại từ đồng nghiệp', NULL, '2025-11-15', 'high', 'Cảnh cáo nghiêm khắc + theo dõi 3 tháng', 1, 0, NULL, NULL, 'https://example.com/hr_complaint.pdf', '2025-11-15 03:00:00', '2025-11-15 03:00:00', 1, 0.00, 0, NULL),
(20, 16, 'verbal_warning', 'Using phone during meeting', 'Sử dụng điện thoại trong họp toàn công ty', NULL, '2025-11-18', 'low', 'Nhắc nhở chung', 1, 1, '2025-11-18 07:30:00', NULL, NULL, '2025-11-18 07:00:00', '2025-11-18 07:30:00', 1, 0.00, 0, NULL),
(21, 18, 'verbal_warning', 'svđsv', 'svsdv', NULL, '2025-11-29', 'low', NULL, 1, 1, '2025-11-29 21:32:08', NULL, NULL, '2025-11-29 21:32:00', '2025-11-29 21:32:08', 0, 0.00, 0, NULL),
(22, 11, 'written_warning', 'acvv', 'âcscasv', NULL, '2025-11-29', 'high', NULL, 1, 0, NULL, NULL, NULL, '2025-11-29 21:32:39', '2025-11-29 21:32:39', 1, 0.00, 0, NULL),
(23, 15, 'written_warning', 'ssdvdsv', 'sdvsdvsdv', '42234234', '2025-11-28', 'high', '23235235', 1, 0, NULL, NULL, NULL, '2025-11-29 21:33:45', '2025-11-29 21:33:45', 1, 0.00, 0, NULL),
(24, 10, 'written_warning', 'âvasv', 'ávsav', 'ávsav', '2025-11-27', 'high', 'sdvsdv', 1, 1, '2025-11-29 21:37:29', NULL, NULL, '2025-11-29 21:37:23', '2025-11-29 21:37:29', 1, 100000.00, 0, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `employee_change_logs`
--

DROP TABLE IF EXISTS `employee_change_logs`;
CREATE TABLE IF NOT EXISTS `employee_change_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `changed_by` int DEFAULT NULL,
  `change_type` enum('create','update','status','contract','document') NOT NULL DEFAULT 'update',
  `previous_data` json DEFAULT NULL,
  `new_data` json DEFAULT NULL,
  `description` text COMMENT 'Mô tả chi tiết thay đổi',
  `note` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_change_user` (`user_id`)
) ENGINE=MyISAM AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `employee_change_logs`
--

INSERT INTO `employee_change_logs` (`id`, `user_id`, `changed_by`, `change_type`, `previous_data`, `new_data`, `description`, `note`, `created_at`) VALUES
(1, 6, 2, 'create', NULL, '{\"email\": \"phuong.hoang@company.com\", \"position\": \"Junior Developer\", \"full_name\": \"Hoàng Thị Phương\"}', NULL, 'Tạo hồ sơ nhân viên mới', '2025-11-25 16:12:53'),
(2, 5, 2, 'update', '{\"phone\": \"0912345678\", \"address\": \"456 Đường ABC, Q.1, TP.HCM\"}', '{\"phone\": \"0987654321\", \"address\": \"789 Đường XYZ, Q.3, TP.HCM\"}', NULL, 'Cập nhật số điện thoại và địa chỉ', '2025-11-25 16:12:53'),
(3, 5, 2, 'status', '{\"status\": \"probation\", \"contract_id\": 145}', '{\"status\": \"active\", \"contract_id\": 178}', NULL, 'Chuyển từ thử việc sang chính thức', '2025-11-25 16:12:53'),
(4, 2, 1, 'contract', '{\"base_salary\": 35000000, \"contract_code\": \"HD-2021-015\", \"contract_type\": \"fixed_term\"}', '{\"base_salary\": 40000000, \"contract_code\": \"HD-2024-089\", \"contract_type\": \"indefinite\"}', NULL, 'Gia hạn hợp đồng và chuyển sang không thời hạn', '2025-11-25 16:12:53'),
(5, 5, 2, 'update', '{\"insurance_salary_base\": 17000000}', '{\"insurance_salary_base\": 20000000}', NULL, 'Điều chỉnh mức lương đóng BHXH theo hợp đồng mới', '2025-11-25 16:12:53'),
(6, 4, 2, 'document', NULL, '{\"file_url\": \"/documents/user_4/degree.pdf\", \"document_type\": \"degree\"}', NULL, 'Upload bằng cấp', '2025-11-25 16:12:53'),
(7, 3, 2, 'document', NULL, '{\"file_url\": \"/documents/user_3/scrum_master.pdf\", \"document_type\": \"certificate\"}', NULL, 'Upload chứng chỉ Scrum Master', '2025-11-25 16:12:53'),
(8, 3, 1, 'update', '{\"position\": \"Senior Developer\", \"department\": \"Engineering\"}', '{\"position\": \"Team Lead\", \"department\": \"Engineering\"}', NULL, 'Thăng chức lên Team Lead', '2025-11-25 16:12:53'),
(9, 4, 2, 'contract', '{\"base_salary\": 16000000}', '{\"base_salary\": 18000000}', NULL, 'Tăng lương định kỳ hàng năm', '2025-11-25 16:12:53'),
(10, 10, 2, 'update', '{\"department\": \"Administration\"}', '{\"department\": \"Human Resources\"}', NULL, 'Chuyển sang phòng Nhân sự', '2025-11-25 16:12:53'),
(11, 7, 1, 'status', '{\"contract_status\": \"draft\"}', '{\"contract_status\": \"active\"}', NULL, 'Kích hoạt hợp đồng tư vấn', '2025-11-25 16:12:53'),
(12, 6, 2, 'status', '{\"status\": \"probation\", \"probation_end_date\": \"2024-03-31\"}', '{\"status\": \"evaluating\", \"evaluation_note\": \"Đánh giá cuối thử việc\"}', NULL, 'Bắt đầu đánh giá kết thúc thử việc', '2025-11-25 16:12:53'),
(13, 10, 1, 'contract', '{\"id\": 11, \"note\": \"Tuyển mới cho phòng Business\", \"terms\": \"Hợp đồng lao động có thời hạn 12 tháng\", \"status\": \"active\", \"user_id\": 10, \"version\": 1, \"benefits\": {\"bonus\": \"Thưởng theo KPI\", \"leave\": \"12 ngày phép/năm\", \"insurance\": \"Bảo hiểm đầy đủ\"}, \"end_date\": \"2025-04-30\", \"position\": \"Business Analyst\", \"signed_by\": 102, \"allowances\": {\"lunch\": 700000, \"phone\": 500000, \"transport\": 700000}, \"created_at\": \"2024-04-25T16:00:00.000Z\", \"created_by\": 102, \"department\": \"Business\", \"start_date\": \"2024-05-01\", \"updated_at\": \"2024-04-25T16:00:00.000Z\", \"base_salary\": \"19000000.00\", \"signed_date\": \"2024-04-25\", \"contract_code\": \"HD-CT-2024-025\", \"contract_type\": \"fixed_term\", \"renewal_count\": 0, \"working_hours\": \"8:00-17:00\", \"attachment_url\": \"/contracts/2024/HD-CT-2024-025.pdf\", \"probation_period\": null, \"termination_date\": null, \"termination_reason\": null, \"previous_contract_id\": null}', '{\"id\": 11, \"note\": \"Tuyển mới cho phòng Business\", \"terms\": \"Hợp đồng lao động có thời hạn 12 tháng\", \"status\": \"active\", \"user_id\": 10, \"version\": 1, \"benefits\": {\"bonus\": \"Thưởng theo KPI\", \"leave\": \"12 ngày phép/năm\", \"insurance\": \"Bảo hiểm đầy đủ\"}, \"end_date\": \"2025-05-10\", \"position\": \"Business Analyst\", \"signed_by\": 102, \"allowances\": {\"lunch\": 700000, \"phone\": 500000, \"transport\": 700000}, \"created_at\": \"2024-04-25T16:00:00.000Z\", \"created_by\": 102, \"department\": \"Business\", \"start_date\": \"2024-05-01\", \"updated_at\": \"2025-11-29T13:44:17.890Z\", \"base_salary\": \"19000000.00\", \"signed_date\": \"2024-04-25\", \"contract_code\": \"HD-CT-2024-025\", \"contract_type\": \"indefinite\", \"renewal_count\": 0, \"working_hours\": \"8:00-17:00\", \"attachment_url\": \"/contracts/2024/HD-CT-2024-025.pdf\", \"probation_period\": null, \"termination_date\": null, \"termination_reason\": null, \"previous_contract_id\": null}', NULL, 'Cập nhật hợp đồng', '2025-11-29 13:44:17'),
(14, 8, 1, 'contract', '{\"id\": 9, \"note\": \"Ứng viên từ chối nhận việc\", \"terms\": \"Hợp đồng thử việc 2 tháng\", \"status\": \"cancelled\", \"user_id\": 8, \"version\": 1, \"benefits\": {\"leave\": \"Theo luật\", \"insurance\": \"Bảo hiểm theo luật\"}, \"end_date\": \"2024-05-30\", \"position\": \"Junior Designer\", \"signed_by\": null, \"allowances\": {\"lunch\": 700000, \"transport\": 400000}, \"created_at\": \"2024-03-20T11:00:00.000Z\", \"created_by\": 103, \"department\": \"Design\", \"start_date\": \"2024-04-01\", \"updated_at\": \"2024-03-28T09:00:00.000Z\", \"base_salary\": \"11000000.00\", \"signed_date\": null, \"contract_code\": \"HD-TV-2024-018\", \"contract_type\": \"probation\", \"renewal_count\": 0, \"working_hours\": \"8:00-17:00\", \"attachment_url\": null, \"probation_period\": 60, \"termination_date\": null, \"termination_reason\": null, \"previous_contract_id\": null}', '{\"id\": 9, \"note\": \"Ứng viên từ chối nhận việc\", \"terms\": \"Hợp đồng thử việc 2 tháng\", \"status\": \"cancelled\", \"user_id\": 8, \"version\": 1, \"benefits\": {\"leave\": \"Theo luật\", \"insurance\": \"Bảo hiểm theo luật\"}, \"end_date\": \"2024-06-01\", \"position\": \"Junior Designer\", \"signed_by\": null, \"allowances\": {\"lunch\": 700000, \"transport\": 400000}, \"created_at\": \"2024-03-20T11:00:00.000Z\", \"created_by\": 103, \"department\": \"Design\", \"start_date\": \"2024-04-01\", \"updated_at\": \"2025-11-29T13:44:47.817Z\", \"base_salary\": \"11000000.00\", \"signed_date\": null, \"contract_code\": \"HD-TV-2024-018\", \"contract_type\": \"fixed_term\", \"renewal_count\": 0, \"working_hours\": \"8:00-17:00\", \"attachment_url\": null, \"probation_period\": 60, \"termination_date\": null, \"termination_reason\": null, \"previous_contract_id\": null}', NULL, 'Cập nhật hợp đồng', '2025-11-29 13:44:47'),
(15, 2, 1, 'contract', '{\"id\": 3, \"note\": \"Nhân viên xuất sắc, làm việc lâu dài\", \"terms\": \"Hợp đồng lao động không thời hạn\", \"status\": \"expired\", \"user_id\": 2, \"version\": 1, \"benefits\": {\"bonus\": \"Thưởng theo KPI + dự án\", \"leave\": \"15 ngày phép/năm\", \"insurance\": \"Bảo hiểm đầy đủ + bổ sung\"}, \"end_date\": null, \"position\": \"Senior Developer\", \"signed_by\": 101, \"allowances\": {\"tech\": 2000000, \"lunch\": 700000, \"housing\": 3000000, \"transport\": 1000000}, \"created_at\": \"2023-05-25T14:00:00.000Z\", \"created_by\": 101, \"department\": \"IT\", \"start_date\": \"2023-06-01\", \"updated_at\": \"2025-11-29T13:50:57.823Z\", \"base_salary\": \"25000000.00\", \"signed_date\": \"2023-05-25\", \"contract_code\": \"HD-KTH-2023-015\", \"contract_type\": \"indefinite\", \"renewal_count\": 0, \"working_hours\": \"8:00-17:00\", \"attachment_url\": \"/contracts/2023/HD-KTH-2023-015.pdf\", \"probation_period\": null, \"termination_date\": null, \"termination_reason\": null, \"previous_contract_id\": null}', '{\"id\": 12, \"note\": \"fwf\", \"status\": \"draft\", \"user_id\": 2, \"version\": 2, \"end_date\": \"2026-01-31\", \"allowances\": {\"tech\": 2000000, \"lunch\": 700000, \"housing\": 3000000, \"transport\": 1000000}, \"created_at\": \"2025-11-29T13:50:57.809Z\", \"created_by\": 1, \"start_date\": \"2025-12-01\", \"updated_at\": \"2025-11-29T13:50:57.809Z\", \"base_salary\": \"112312312\", \"contract_type\": \"indefinite\", \"renewal_count\": 0, \"working_hours\": \"8:00-17:00\", \"previous_contract_id\": 3}', NULL, 'fwf', '2025-11-29 13:50:57'),
(16, 9, 1, 'update', '{\"id\": 9, \"name\": \"abc\", \"role\": [\"project_manager\", \"accountant\"], \"email\": \"123@gmail.com\", \"phone\": null, \"gender\": null, \"status\": \"active\", \"address\": null, \"password\": \"123456\", \"position\": null, \"tax_code\": null, \"hire_date\": null, \"work_mode\": \"onsite\", \"created_at\": \"2025-10-16T17:24:28.000Z\", \"deleted_at\": null, \"manager_id\": null, \"partner_id\": null, \"updated_at\": \"2025-10-16T17:24:28.000Z\", \"base_salary\": \"0.00\", \"bank_account\": null, \"date_of_birth\": null, \"department_id\": null, \"employee_code\": null, \"work_location\": null, \"marital_status\": \"single\", \"personal_email\": null, \"emergency_phone\": null, \"default_shift_id\": null, \"insurance_number\": null, \"emergency_contact\": null, \"employment_status\": \"active\", \"last_working_date\": null, \"national_id_number\": null, \"probation_end_date\": null, \"national_id_issued_date\": null, \"national_id_issued_place\": null}', '{\"id\": 9, \"name\": \"abc\", \"role\": [\"project_manager\", \"accountant\"], \"email\": \"123@gmail.com\", \"phone\": null, \"gender\": null, \"status\": \"active\", \"address\": null, \"password\": \"123456\", \"position\": null, \"tax_code\": null, \"hire_date\": null, \"work_mode\": \"onsite\", \"created_at\": \"2025-10-16T17:24:28.000Z\", \"deleted_at\": null, \"manager_id\": null, \"partner_id\": null, \"updated_at\": \"2025-11-29T14:16:44.859Z\", \"base_salary\": \"0.00\", \"bank_account\": null, \"date_of_birth\": null, \"department_id\": null, \"employee_code\": \"fg23\", \"work_location\": null, \"marital_status\": \"single\", \"personal_email\": null, \"emergency_phone\": null, \"default_shift_id\": null, \"insurance_number\": null, \"emergency_contact\": null, \"employment_status\": \"active\", \"last_working_date\": null, \"national_id_number\": null, \"probation_end_date\": null, \"national_id_issued_date\": null, \"national_id_issued_place\": null}', NULL, 'Cập nhật hồ sơ', '2025-11-29 14:16:44'),
(17, 18, 1, 'create', NULL, '{\"id\": 18, \"name\": \"dbdbdbsdbs\", \"role\": [\"[\\\"employee\\\"]\"], \"email\": \"rdbdb@gmail.com\", \"gender\": \"undisclosed\", \"status\": \"active\", \"password\": \"123456\", \"position\": \"\", \"work_mode\": \"onsite\", \"created_at\": \"2025-11-29T14:22:46.045Z\", \"updated_at\": \"2025-11-29T14:22:46.045Z\", \"base_salary\": 0, \"department_id\": null, \"employee_code\": \"dbdb243\", \"marital_status\": \"single\", \"employment_status\": \"active\"}', NULL, 'Tạo mới nhân viên', '2025-11-29 14:22:46'),
(18, 18, 1, 'update', '{\"id\": 18, \"name\": \"dbdbdbsdbs\", \"role\": [\"[\\\"employee\\\"]\"], \"email\": \"rdbdb@gmail.com\", \"phone\": null, \"gender\": \"\", \"status\": \"active\", \"address\": null, \"password\": \"123456\", \"position\": \"\", \"tax_code\": null, \"hire_date\": null, \"work_mode\": \"onsite\", \"created_at\": \"2025-11-29T14:22:46.000Z\", \"deleted_at\": null, \"manager_id\": null, \"partner_id\": null, \"updated_at\": \"2025-11-29T14:22:46.000Z\", \"base_salary\": \"0.00\", \"bank_account\": null, \"date_of_birth\": null, \"department_id\": null, \"employee_code\": \"dbdb243\", \"work_location\": null, \"marital_status\": \"single\", \"personal_email\": null, \"emergency_phone\": null, \"default_shift_id\": null, \"insurance_number\": null, \"emergency_contact\": null, \"employment_status\": \"active\", \"last_working_date\": null, \"national_id_number\": null, \"probation_end_date\": null, \"national_id_issued_date\": null, \"national_id_issued_place\": null}', '{\"id\": 18, \"name\": \"dbdbdbsdbs\", \"role\": [\"[\\\"employee\\\"]\"], \"email\": \"rdbdb@gmail.com\", \"phone\": null, \"gender\": \"\", \"status\": \"active\", \"address\": null, \"password\": \"123456\", \"position\": \"\", \"tax_code\": null, \"hire_date\": null, \"work_mode\": \"onsite\", \"created_at\": \"2025-11-29T14:22:46.000Z\", \"deleted_at\": null, \"manager_id\": null, \"partner_id\": null, \"updated_at\": \"2025-11-29T14:48:55.954Z\", \"base_salary\": \"0.00\", \"bank_account\": null, \"date_of_birth\": null, \"department_id\": null, \"employee_code\": \"vgg86\", \"work_location\": null, \"marital_status\": \"single\", \"personal_email\": null, \"emergency_phone\": null, \"default_shift_id\": null, \"insurance_number\": null, \"emergency_contact\": null, \"employment_status\": \"active\", \"last_working_date\": null, \"national_id_number\": null, \"probation_end_date\": null, \"national_id_issued_date\": null, \"national_id_issued_place\": null}', NULL, 'Cập nhật hồ sơ', '2025-11-29 14:48:55'),
(19, 18, 1, 'update', '{\"id\": 18, \"name\": \"dbdbdbsdbs\", \"role\": [\"[\\\"employee\\\"]\"], \"email\": \"rdbdb@gmail.com\", \"phone\": null, \"gender\": \"\", \"status\": \"active\", \"address\": null, \"password\": \"123456\", \"position\": \"\", \"tax_code\": null, \"hire_date\": null, \"work_mode\": \"onsite\", \"created_at\": \"2025-11-29T14:22:46.000Z\", \"deleted_at\": null, \"manager_id\": null, \"partner_id\": null, \"updated_at\": \"2025-11-29T14:48:55.000Z\", \"base_salary\": \"0.00\", \"bank_account\": null, \"date_of_birth\": null, \"department_id\": null, \"employee_code\": \"vgg86\", \"work_location\": null, \"marital_status\": \"single\", \"personal_email\": null, \"emergency_phone\": null, \"default_shift_id\": null, \"insurance_number\": null, \"emergency_contact\": null, \"employment_status\": \"active\", \"last_working_date\": null, \"national_id_number\": null, \"probation_end_date\": null, \"national_id_issued_date\": null, \"national_id_issued_place\": null}', '{\"id\": 18, \"name\": \"dbdbdbsdbs\", \"role\": [\"[\\\"employee\\\"]\"], \"email\": \"rdbdb@gmail.com\", \"phone\": null, \"gender\": \"\", \"status\": \"active\", \"address\": null, \"password\": \"123456\", \"position\": \"\", \"tax_code\": null, \"hire_date\": null, \"work_mode\": \"onsite\", \"created_at\": \"2025-11-29T14:22:46.000Z\", \"deleted_at\": null, \"manager_id\": null, \"partner_id\": null, \"updated_at\": \"2025-11-29T14:51:56.857Z\", \"base_salary\": \"0.00\", \"bank_account\": null, \"date_of_birth\": null, \"department_id\": null, \"employee_code\": \"jvj66\", \"work_location\": null, \"marital_status\": \"single\", \"personal_email\": null, \"emergency_phone\": null, \"default_shift_id\": null, \"insurance_number\": null, \"emergency_contact\": null, \"employment_status\": \"active\", \"last_working_date\": null, \"national_id_number\": null, \"probation_end_date\": null, \"national_id_issued_date\": null, \"national_id_issued_place\": null}', 'Cập nhật hồ sơ', 'Cập nhật hồ sơ', '2025-11-29 14:51:56');

-- --------------------------------------------------------

--
-- Table structure for table `employee_payroll_components`
--

DROP TABLE IF EXISTS `employee_payroll_components`;
CREATE TABLE IF NOT EXISTS `employee_payroll_components` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `component_id` int NOT NULL,
  `value` decimal(15,2) NOT NULL COMMENT 'Amount for this employee',
  `effective_from` date NOT NULL,
  `effective_to` date DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `component_id` (`component_id`),
  KEY `idx_user_component` (`user_id`,`component_id`),
  KEY `idx_effective_dates` (`effective_from`,`effective_to`)
) ENGINE=InnoDB AUTO_INCREMENT=113 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Employee-specific payroll component values';

--
-- Dumping data for table `employee_payroll_components`
--

INSERT INTO `employee_payroll_components` (`id`, `user_id`, `component_id`, `value`, `effective_from`, `effective_to`, `notes`, `created_at`, `updated_at`) VALUES
(2, 2, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(3, 4, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(4, 5, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(5, 8, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(6, 9, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(7, 11, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(8, 12, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(9, 13, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(10, 14, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(11, 15, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(12, 16, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(13, 18, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(14, 3, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(15, 10, 1, 15000000.00, '2025-01-01', NULL, 'Lương cơ bản mặc định', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(17, 2, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(18, 4, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(19, 5, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(20, 8, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(21, 9, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(22, 11, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(23, 12, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(24, 13, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(25, 14, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(26, 15, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(27, 16, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(28, 18, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(29, 3, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(30, 10, 2, 730000.00, '2025-01-01', NULL, 'Phụ cấp ăn trưa', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(32, 2, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(33, 4, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(34, 5, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(35, 8, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(36, 9, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(37, 11, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(38, 12, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(39, 13, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(40, 14, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(41, 15, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(42, 16, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(43, 18, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(44, 3, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(45, 10, 3, 500000.00, '2025-01-01', NULL, 'Phụ cấp xăng xe', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(47, 2, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(48, 4, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(49, 5, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(50, 8, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(51, 9, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(52, 11, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(53, 12, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(54, 13, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(55, 14, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(56, 15, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(57, 16, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(58, 18, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(59, 3, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(60, 10, 4, 200000.00, '2025-01-01', NULL, 'Phụ cấp điện thoại', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(62, 2, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(63, 4, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(64, 5, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(65, 8, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(66, 9, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(67, 11, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(68, 12, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(69, 13, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(70, 14, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(71, 15, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(72, 16, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(73, 18, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(74, 3, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(75, 10, 10, 0.00, '2025-01-01', NULL, 'BHXH 8%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(77, 2, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(78, 4, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(79, 5, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(80, 8, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(81, 9, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(82, 11, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(83, 12, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(84, 13, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(85, 14, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(86, 15, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(87, 16, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(88, 18, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(89, 3, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(90, 10, 11, 0.00, '2025-01-01', NULL, 'BHYT 1.5%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(92, 2, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(93, 4, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(94, 5, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(95, 8, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(96, 9, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(97, 11, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(98, 12, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(99, 13, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(100, 14, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(101, 15, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(102, 16, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(103, 18, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(104, 3, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(105, 10, 12, 0.00, '2025-01-01', NULL, 'BHTN 1%', '2025-11-30 03:11:24', '2025-11-30 03:11:24'),
(106, 1, 1, 15000000.00, '2025-01-01', NULL, NULL, '2025-11-30 03:15:51', '2025-11-30 03:15:51'),
(107, 1, 2, 730000.00, '2025-01-01', NULL, NULL, '2025-11-30 03:15:51', '2025-11-30 03:15:51'),
(108, 1, 3, 500000.00, '2025-01-01', NULL, NULL, '2025-11-30 03:15:51', '2025-11-30 03:15:51'),
(109, 1, 4, 200000.00, '2025-01-01', NULL, NULL, '2025-11-30 03:15:51', '2025-11-30 03:15:51'),
(110, 1, 10, 0.00, '2025-01-01', NULL, NULL, '2025-11-30 03:15:51', '2025-11-30 03:15:51'),
(111, 1, 11, 0.00, '2025-01-01', NULL, NULL, '2025-11-30 03:15:51', '2025-11-30 03:15:51'),
(112, 1, 12, 0.00, '2025-01-01', NULL, NULL, '2025-11-30 03:15:51', '2025-11-30 03:15:51');

-- --------------------------------------------------------

--
-- Table structure for table `employment_contracts`
--

DROP TABLE IF EXISTS `employment_contracts`;
CREATE TABLE IF NOT EXISTS `employment_contracts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `contract_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contract_type` enum('probation','fixed_term','indefinite','seasonal','project_based') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'probation',
  `start_date` date NOT NULL,
  `end_date` date DEFAULT NULL,
  `position` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `base_salary` decimal(15,2) DEFAULT NULL,
  `allowances` json DEFAULT NULL,
  `working_hours` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '8:00-17:00',
  `probation_period` int DEFAULT NULL,
  `terms` text COLLATE utf8mb4_unicode_ci,
  `benefits` json DEFAULT NULL,
  `status` enum('draft','active','expired','terminated','renewed','cancelled') COLLATE utf8mb4_unicode_ci DEFAULT 'draft',
  `signed_date` date DEFAULT NULL,
  `signed_by` int DEFAULT NULL,
  `attachment_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `termination_date` date DEFAULT NULL,
  `termination_reason` text COLLATE utf8mb4_unicode_ci,
  `renewal_count` int DEFAULT '0',
  `version` int DEFAULT '1',
  `previous_contract_id` int DEFAULT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `created_by` int DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `contract_code` (`contract_code`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_contract_code` (`contract_code`),
  KEY `idx_contract_type` (`contract_type`),
  KEY `idx_status` (`status`),
  KEY `idx_start_date` (`start_date`),
  KEY `idx_end_date` (`end_date`),
  KEY `idx_signed_by` (`signed_by`),
  KEY `idx_previous_contract_id` (`previous_contract_id`),
  KEY `idx_version` (`version`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `employment_contracts`
--

INSERT INTO `employment_contracts` (`id`, `user_id`, `contract_code`, `contract_type`, `start_date`, `end_date`, `position`, `department`, `base_salary`, `allowances`, `working_hours`, `probation_period`, `terms`, `benefits`, `status`, `signed_date`, `signed_by`, `attachment_url`, `termination_date`, `termination_reason`, `renewal_count`, `version`, `previous_contract_id`, `note`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 1, 'HD-TV-2024-001', 'probation', '2024-01-15', '2024-03-15', 'Junior Developer', 'IT', 12000000.00, '{\"lunch\": 700000, \"transport\": 500000}', '8:00-17:00', 60, 'Thử việc 2 tháng với mức lương 85% lương chính thức', '{\"leave\": \"12 ngày phép/năm\", \"insurance\": \"Bảo hiểm xã hội theo luật\"}', 'active', '2024-01-10', 101, '/contracts/2024/HD-TV-2024-001.pdf', NULL, NULL, 0, 1, NULL, 'Ứng viên có kinh nghiệm 6 tháng', 101, '2024-01-10 09:00:00', '2024-01-10 09:00:00'),
(2, 1, 'HD-CT-2024-002', 'fixed_term', '2024-03-16', '2025-03-15', 'Developer', 'IT', 15000000.00, '{\"lunch\": 700000, \"housing\": 2000000, \"transport\": 500000}', '8:00-17:00', NULL, 'Hợp đồng lao động có thời hạn 12 tháng', '{\"bonus\": \"Thưởng theo KPI\", \"leave\": \"12 ngày phép/năm\", \"insurance\": \"Bảo hiểm đầy đủ\"}', 'active', '2024-03-10', 101, '/contracts/2024/HD-CT-2024-002.pdf', NULL, NULL, 0, 1, 1, 'Chuyển từ thử việc sang chính thức', 101, '2024-03-10 10:00:00', '2024-03-10 10:00:00'),
(3, 2, 'HD-KTH-2023-015', 'indefinite', '2023-06-01', NULL, 'Senior Developer', 'IT', 25000000.00, '{\"tech\": 2000000, \"lunch\": 700000, \"housing\": 3000000, \"transport\": 1000000}', '8:00-17:00', NULL, 'Hợp đồng lao động không thời hạn', '{\"bonus\": \"Thưởng theo KPI + dự án\", \"leave\": \"15 ngày phép/năm\", \"insurance\": \"Bảo hiểm đầy đủ + bổ sung\"}', 'expired', '2023-05-25', 101, '/contracts/2023/HD-KTH-2023-015.pdf', NULL, NULL, 0, 1, NULL, 'Nhân viên xuất sắc, làm việc lâu dài', 101, '2023-05-25 14:00:00', '2025-11-29 13:50:57'),
(4, 3, 'HD-CT-2023-020', 'fixed_term', '2024-01-01', '2024-12-31', 'Marketing Manager', 'Marketing', 22000000.00, '{\"lunch\": 700000, \"phone\": 500000, \"transport\": 800000}', '8:00-17:00', NULL, 'Hợp đồng gia hạn lần 2', '{\"bonus\": \"Thưởng quý\", \"leave\": \"14 ngày phép/năm\", \"insurance\": \"Bảo hiểm đầy đủ\"}', 'active', '2023-12-20', 101, '/contracts/2024/HD-CT-2023-020-v3.pdf', NULL, NULL, 2, 3, 50, 'Gia hạn lần thứ 2', 101, '2023-12-20 11:00:00', '2023-12-20 11:00:00'),
(5, 4, 'HD-DA-2024-008', 'project_based', '2024-02-01', '2024-06-30', 'Project Consultant', 'Consulting', 18000000.00, '{\"lunch\": 700000, \"transport\": 600000}', 'Linh hoạt', NULL, 'Hợp đồng theo dự án X - kết thúc khi hoàn thành', '{\"leave\": \"Theo thỏa thuận\", \"insurance\": \"Bảo hiểm theo luật\"}', 'active', '2024-01-25', 102, '/contracts/2024/HD-DA-2024-008.pdf', NULL, NULL, 0, 1, NULL, 'Dự án phát triển hệ thống ERP', 102, '2024-01-25 15:30:00', '2024-01-25 15:30:00'),
(6, 5, 'HD-MV-2024-012', 'seasonal', '2024-06-01', '2024-09-30', 'Sales Staff', 'Sales', 10000000.00, '{\"lunch\": 500000, \"transport\": 300000, \"commission\": \"Hoa hồng theo doanh số\"}', '8:00-17:00', NULL, 'Hợp đồng mùa cao điểm từ tháng 6-9', '{\"leave\": \"Theo luật lao động\", \"insurance\": \"Bảo hiểm theo luật\"}', 'draft', NULL, NULL, NULL, NULL, NULL, 0, 1, NULL, 'Tuyển thêm cho mùa cao điểm', 103, '2024-05-15 09:00:00', '2024-05-15 09:00:00'),
(7, 6, 'HD-CT-2023-005', 'fixed_term', '2023-01-15', '2024-01-14', 'Accountant', 'Finance', 16000000.00, '{\"lunch\": 700000, \"transport\": 500000}', '8:00-17:00', NULL, 'Hợp đồng có thời hạn 12 tháng', '{\"leave\": \"12 ngày phép/năm\", \"insurance\": \"Bảo hiểm đầy đủ\"}', 'expired', '2023-01-10', 101, '/contracts/2023/HD-CT-2023-005.pdf', NULL, NULL, 0, 1, NULL, 'Hợp đồng đã hết hạn, không gia hạn', 101, '2023-01-10 10:00:00', '2024-01-14 17:00:00'),
(8, 7, 'HD-CT-2023-030', 'fixed_term', '2023-08-01', '2024-07-31', 'HR Officer', 'HR', 14000000.00, '{\"lunch\": 700000, \"transport\": 500000}', '8:00-17:00', NULL, 'Hợp đồng có thời hạn', '{\"leave\": \"12 ngày phép/năm\", \"insurance\": \"Bảo hiểm đầy đủ\"}', 'terminated', '2023-07-25', 101, '/contracts/2023/HD-CT-2023-030.pdf', '2024-02-28', 'Nghỉ việc theo nguyện vọng cá nhân để chuyển công ty', 0, 1, NULL, 'Nhân viên xin nghỉ việc', 101, '2023-07-25 14:00:00', '2024-02-28 17:00:00'),
(9, 8, 'HD-TV-2024-018', 'fixed_term', '2024-04-01', '2024-06-01', 'Junior Designer', 'Design', 11000000.00, '{\"lunch\": 700000, \"transport\": 400000}', '8:00-17:00', 60, 'Hợp đồng thử việc 2 tháng', '{\"leave\": \"Theo luật\", \"insurance\": \"Bảo hiểm theo luật\"}', 'cancelled', NULL, NULL, NULL, NULL, NULL, 0, 1, NULL, 'Ứng viên từ chối nhận việc', 103, '2024-03-20 11:00:00', '2025-11-29 13:44:47'),
(11, 10, 'HD-CT-2024-025', 'indefinite', '2024-05-01', '2025-05-10', 'Business Analyst', 'Business', 19000000.00, '{\"lunch\": 700000, \"phone\": 500000, \"transport\": 700000}', '8:00-17:00', NULL, 'Hợp đồng lao động có thời hạn 12 tháng', '{\"bonus\": \"Thưởng theo KPI\", \"leave\": \"12 ngày phép/năm\", \"insurance\": \"Bảo hiểm đầy đủ\"}', 'active', '2024-04-25', 102, '/contracts/2024/HD-CT-2024-025.pdf', NULL, NULL, 0, 1, NULL, 'Tuyển mới cho phòng Business', 102, '2024-04-25 16:00:00', '2025-11-29 13:44:17'),
(12, 2, NULL, 'indefinite', '2025-12-01', '2026-01-31', NULL, NULL, 112312312.00, '{\"tech\": 2000000, \"lunch\": 700000, \"housing\": 3000000, \"transport\": 1000000}', '8:00-17:00', NULL, NULL, NULL, 'draft', NULL, NULL, NULL, NULL, NULL, 0, 2, 3, 'fwf', 1, '2025-11-29 13:50:57', '2025-11-29 13:50:57');

-- --------------------------------------------------------

--
-- Table structure for table `holidays`
--

DROP TABLE IF EXISTS `holidays`;
CREATE TABLE IF NOT EXISTS `holidays` (
  `id` int NOT NULL AUTO_INCREMENT,
  `holiday_name` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `holiday_date` date NOT NULL,
  `holiday_type` enum('public','company','regional') COLLATE utf8mb4_general_ci DEFAULT 'public',
  `is_recurring` tinyint(1) DEFAULT '0',
  `description` text COLLATE utf8mb4_general_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_holiday` (`holiday_date`,`holiday_name`),
  KEY `idx_holidays_date` (`holiday_date`),
  KEY `idx_holidays_type` (`holiday_type`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `holidays`
--

INSERT INTO `holidays` (`id`, `holiday_name`, `holiday_date`, `holiday_type`, `is_recurring`, `description`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Tết Dương lịch', '2025-01-01', 'public', 1, 'Nghỉ Tết Dương lịch', '2024-12-31 17:00:00', '2024-12-31 17:00:00', NULL),
(2, 'Tết Nguyên đán', '2025-01-29', 'public', 1, 'Nghỉ Tết Âm lịch', '2025-01-28 17:00:00', '2025-01-28 17:00:00', NULL),
(3, 'Giỗ Tổ Hùng Vương', '2025-04-18', 'public', 1, 'Nghỉ giỗ Tổ', '2025-04-17 17:00:00', '2025-04-17 17:00:00', NULL),
(4, 'Ngày Giải phóng miền Nam', '2025-04-30', 'public', 1, 'Nghỉ 30/4', '2025-04-29 17:00:00', '2025-04-29 17:00:00', NULL),
(5, 'Quốc tế Lao động', '2025-05-01', 'public', 1, 'Nghỉ 1/5', '2025-04-30 17:00:00', '2025-04-30 17:00:00', NULL),
(6, 'Quốc khánh', '2025-09-02', 'public', 1, 'Nghỉ 2/9', '2025-09-01 17:00:00', '2025-09-01 17:00:00', NULL),
(7, 'Ngày Công ty thành lập', '2025-06-15', 'company', 0, 'Nghỉ kỷ niệm công ty', '2025-06-14 17:00:00', '2025-06-14 17:00:00', NULL),
(8, 'Giáng sinh', '2025-12-25', 'public', 1, 'Nghỉ Giáng sinh', '2025-12-24 17:00:00', '2025-12-24 17:00:00', NULL),
(9, 'Tết Dương lịch (bù)', '2025-01-02', 'public', 0, 'Nghỉ bù Tết Dương', '2025-01-01 17:00:00', '2025-01-01 17:00:00', NULL),
(10, 'Tết Nguyên đán (bù)', '2025-02-03', 'public', 0, 'Nghỉ bù Tết Âm', '2025-02-02 17:00:00', '2025-02-02 17:00:00', NULL),
(11, 'Ngày Phụ nữ Việt Nam', '2025-10-20', 'company', 1, 'Nghỉ cho nhân viên nữ', '2025-10-19 17:00:00', '2025-10-19 17:00:00', NULL),
(12, 'Ngày Nhà giáo Việt Nam', '2025-11-20', 'regional', 0, 'Nghỉ khu vực giáo dục', '2025-11-19 17:00:00', '2025-11-19 17:00:00', NULL),
(13, 'Ngày Quốc tế Phụ nữ', '2025-03-08', 'public', 1, 'Nghỉ 8/3', '2025-03-07 17:00:00', '2025-03-07 17:00:00', NULL),
(14, 'Ngày Thiếu nhi', '2025-06-01', 'company', 1, 'Nghỉ cho nhân viên có con nhỏ', '2025-05-31 17:00:00', '2025-05-31 17:00:00', NULL),
(15, 'Ngày Gia đình Việt Nam', '2025-06-28', 'company', 0, 'Nghỉ gia đình', '2025-06-27 17:00:00', '2025-06-27 17:00:00', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `hr_permissions`
--

DROP TABLE IF EXISTS `hr_permissions`;
CREATE TABLE IF NOT EXISTS `hr_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `resource` varchar(100) NOT NULL,
  `can_view` tinyint(1) NOT NULL DEFAULT '1',
  `can_edit` tinyint(1) NOT NULL DEFAULT '0',
  `can_approve` tinyint(1) NOT NULL DEFAULT '0',
  `created_by` int DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_hr_permissions_user_resource` (`user_id`,`resource`)
) ENGINE=MyISAM AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `hr_permissions`
--

INSERT INTO `hr_permissions` (`id`, `user_id`, `resource`, `can_view`, `can_edit`, `can_approve`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 2, 'employee_profile', 1, 1, 1, 1, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(2, 2, 'employment_contract', 1, 1, 1, 1, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(3, 2, 'social_insurance', 1, 1, 1, 1, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(4, 2, 'salary_management', 1, 1, 1, 1, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(5, 2, 'leave_request', 1, 1, 1, 1, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(6, 2, 'recruitment', 1, 1, 1, 1, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(7, 3, 'employee_profile', 1, 0, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(8, 3, 'leave_request', 1, 0, 1, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(9, 3, 'performance_review', 1, 1, 1, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(10, 10, 'employee_profile', 1, 1, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(11, 10, 'employment_contract', 1, 1, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(12, 10, 'social_insurance', 1, 1, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(13, 10, 'leave_request', 1, 1, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(14, 11, 'salary_management', 1, 1, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(16, 11, 'employment_contract', 1, 0, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(17, 4, 'employee_profile', 1, 0, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(18, 4, 'leave_request', 1, 1, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(19, 5, 'employee_profile', 1, 0, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(20, 5, 'leave_request', 1, 1, 0, 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53');

-- --------------------------------------------------------

--
-- Table structure for table `invoices`
--

DROP TABLE IF EXISTS `invoices`;
CREATE TABLE IF NOT EXISTS `invoices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `number` varchar(100) NOT NULL,
  `issue_date` date DEFAULT NULL,
  `amount` decimal(18,2) DEFAULT NULL,
  `vat_amount` decimal(18,2) DEFAULT NULL,
  `contract_id` int DEFAULT NULL,
  `transaction_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `number` (`number`),
  KEY `contract_id` (`contract_id`),
  KEY `transaction_id` (`transaction_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `invoices`
--

INSERT INTO `invoices` (`id`, `number`, `issue_date`, `amount`, `vat_amount`, `contract_id`, `transaction_id`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'INV001', '2025-02-01', 900000000.00, 90000000.00, 1, NULL, '2025-09-01 11:00:00', '2025-09-01 11:00:00', NULL),
(2, 'INV002', '2025-03-01', 450000000.00, 45000000.00, 2, NULL, '2025-09-02 05:00:00', '2025-09-02 05:00:00', NULL),
(3, 'INV003', '2025-04-01', 1800000000.00, 144000000.00, 3, NULL, '2025-09-03 06:00:00', '2025-09-03 06:00:00', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `it_teams`
--

DROP TABLE IF EXISTS `it_teams`;
CREATE TABLE IF NOT EXISTS `it_teams` (
  `id` int NOT NULL AUTO_INCREMENT,
  `team_name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `team_lead_id` int DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `team_lead_id` (`team_lead_id`),
  KEY `idx_active` (`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `it_teams`
--

INSERT INTO `it_teams` (`id`, `team_name`, `team_lead_id`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'IT Support Level 1', NULL, 'Đội hỗ trợ cấp 1', 1, '2025-11-29 22:38:36', '2025-11-29 22:38:36'),
(2, 'IT Support Level 2', NULL, 'Đội hỗ trợ cấp 2', 1, '2025-11-29 22:38:36', '2025-11-29 22:38:36'),
(3, 'Network Team', NULL, 'Đội quản lý hệ thống mạng', 1, '2025-11-29 22:38:36', '2025-11-29 22:38:36'),
(4, 'System Admin Team', NULL, 'Đội quản trị hệ thống', 1, '2025-11-29 22:38:36', '2025-11-29 22:38:36'),
(5, 'greg', NULL, 'ẻgerg', 1, '2025-11-29 23:45:59', '2025-11-29 23:45:59');

-- --------------------------------------------------------

--
-- Table structure for table `it_team_members`
--

DROP TABLE IF EXISTS `it_team_members`;
CREATE TABLE IF NOT EXISTS `it_team_members` (
  `id` int NOT NULL AUTO_INCREMENT,
  `team_id` int NOT NULL,
  `user_id` int NOT NULL,
  `role` enum('lead','member') COLLATE utf8mb4_unicode_ci DEFAULT 'member',
  `joined_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_team_user` (`team_id`,`user_id`),
  KEY `idx_team` (`team_id`),
  KEY `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `knowledge_base`
--

DROP TABLE IF EXISTS `knowledge_base`;
CREATE TABLE IF NOT EXISTS `knowledge_base` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(500) COLLATE utf8mb4_general_ci NOT NULL,
  `content` text COLLATE utf8mb4_general_ci NOT NULL,
  `solution_steps` text COLLATE utf8mb4_general_ci COMMENT 'Các bước giải quyết chi tiết',
  `category` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `tags` json DEFAULT NULL,
  `related_ticket_ids` json DEFAULT NULL,
  `view_count` int DEFAULT '0',
  `helpful_count` int DEFAULT '0',
  `not_helpful_count` int DEFAULT '0',
  `status` enum('draft','published','archived') COLLATE utf8mb4_general_ci DEFAULT 'draft',
  `author_id` int NOT NULL,
  `published_at` timestamp NULL DEFAULT NULL,
  `last_updated_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_kb_category` (`category`),
  KEY `idx_kb_status` (`status`),
  KEY `idx_kb_author` (`author_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `knowledge_base`
--

INSERT INTO `knowledge_base` (`id`, `title`, `content`, `solution_steps`, `category`, `tags`, `related_ticket_ids`, `view_count`, `helpful_count`, `not_helpful_count`, `status`, `author_id`, `published_at`, `last_updated_by`, `created_at`, `updated_at`) VALUES
(1, 'Hướng dẫn chấm công', 'Hướng dẫn sử dụng hệ thống chấm công web/mobile.', NULL, 'HR', '[\"chấm công\", \"attendance\"]', '[1, 2]', 100, 50, 5, 'archived', 1, '2025-10-01 02:00:00', 1, '2025-10-01 01:00:00', '2025-11-30 00:14:38'),
(2, 'Quy định nghỉ phép', 'Quy định về nghỉ phép năm, bệnh, cá nhân.', NULL, 'HR', '[\"nghỉ phép\", \"leave\"]', '[3]', 80, 40, 3, 'published', 2, '2025-10-05 03:00:00', 2, '2025-10-05 02:00:00', '2025-10-05 03:00:00'),
(3, 'Tính lương tăng ca', 'Cách tính lương tăng ca theo luật lao động.', NULL, 'Payroll', '[\"tăng ca\", \"overtime\"]', '[4, 5]', 120, 60, 10, 'draft', 1, NULL, 1, '2025-10-10 04:00:00', '2025-10-10 04:00:00'),
(4, 'Vi phạm lao động', 'Các loại vi phạm và hình thức kỷ luật.', NULL, 'Compliance', '[\"kỷ luật\", \"violation\"]', '[6]', 90, 45, 4, 'published', 2, '2025-10-15 05:00:00', 2, '2025-10-15 04:00:00', '2025-10-15 05:00:00'),
(5, 'Đào tạo nội bộ', 'Các chương trình đào tạo công ty.', NULL, 'Training', '[\"đào tạo\", \"training\"]', '[7, 8]', 70, 35, 2, 'archived', 1, '2025-10-20 06:00:00', 1, '2025-10-20 05:00:00', '2025-10-20 06:00:00'),
(6, 'Bảo hiểm xã hội', 'Hướng dẫn đóng BHXH.', NULL, 'HR', '[\"bảo hiểm\", \"insurance\"]', '[9]', 110, 55, 6, 'published', 2, '2025-10-25 07:00:00', 2, '2025-10-25 06:00:00', '2025-10-25 07:00:00'),
(7, 'Hệ thống ticket', 'Cách sử dụng hệ thống ticket hỗ trợ.', NULL, 'Support', '[\"ticket\", \"support\"]', '[10, 11]', 95, 48, 5, 'draft', 1, NULL, 1, '2025-11-01 08:00:00', '2025-11-01 08:00:00'),
(8, 'Quy định giờ làm', 'Giờ làm việc tiêu chuẩn và ca làm.', NULL, 'Attendance', '[\"giờ làm\", \"shift\"]', '[12]', 85, 42, 3, 'published', 2, '2025-11-05 09:00:00', 2, '2025-11-05 08:00:00', '2025-11-05 09:00:00'),
(9, 'Điều chỉnh lương', 'Quy trình điều chỉnh lương.', NULL, 'Payroll', '[\"lương\", \"salary\"]', '[13, 14]', 105, 52, 7, 'published', 1, '2025-11-10 10:00:00', 1, '2025-11-10 09:00:00', '2025-11-10 10:00:00'),
(10, 'Khen thưởng', 'Các hình thức khen thưởng nhân viên.', NULL, 'Rewards', '[\"khen thưởng\", \"reward\"]', '[15]', 75, 38, 4, 'archived', 2, '2025-11-15 11:00:00', 2, '2025-11-15 10:00:00', '2025-11-15 11:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `leave_balances`
--

DROP TABLE IF EXISTS `leave_balances`;
CREATE TABLE IF NOT EXISTS `leave_balances` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `leave_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'annual, sick, personal, unpaid',
  `year` int NOT NULL,
  `total_days` decimal(5,2) NOT NULL DEFAULT '12.00' COMMENT 'Total allocated days for the year',
  `used_days` decimal(5,2) NOT NULL DEFAULT '0.00' COMMENT 'Days used/approved',
  `pending_days` decimal(5,2) NOT NULL DEFAULT '0.00' COMMENT 'Days in pending requests',
  `remaining_days` decimal(5,2) GENERATED ALWAYS AS (((`total_days` - `used_days`) - `pending_days`)) STORED COMMENT 'Available days',
  `carry_forward_days` decimal(5,2) DEFAULT '0.00' COMMENT 'Days carried from previous year',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_type_year` (`user_id`,`leave_type`,`year`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_year` (`year`),
  KEY `idx_leave_type` (`leave_type`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Employee leave balance tracking per year and type';

--
-- Dumping data for table `leave_balances`
--

INSERT INTO `leave_balances` (`id`, `user_id`, `leave_type`, `year`, `total_days`, `used_days`, `pending_days`, `carry_forward_days`, `notes`, `created_at`, `updated_at`) VALUES
(1, 1, 'annual', 2025, 12.00, 2.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-29 19:35:02'),
(2, 2, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(3, 3, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(4, 4, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(5, 5, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(6, 8, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(7, 10, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(8, 11, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(9, 12, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(10, 13, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(11, 14, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(12, 15, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(13, 16, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(14, 18, 'annual', 2025, 12.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(17, 1, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(18, 2, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(19, 3, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(20, 4, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(21, 5, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(22, 8, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(23, 10, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(24, 11, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(25, 12, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(26, 13, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(27, 14, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(28, 15, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(29, 16, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(30, 18, 'sick', 2025, 30.00, 0.00, 0.00, 0.00, NULL, '2025-11-30 02:22:55', '2025-11-30 02:22:55'),
(33, 1, 'personal', 2025, 5.00, 0.00, 0.00, 0.00, NULL, '2025-11-29 19:23:13', '2025-11-29 19:23:13'),
(34, 1, 'unpaid', 2025, 999.00, 0.00, 0.00, 0.00, NULL, '2025-11-29 19:23:13', '2025-11-29 19:23:13');

-- --------------------------------------------------------

--
-- Table structure for table `leave_early_requests`
--

DROP TABLE IF EXISTS `leave_early_requests`;
CREATE TABLE IF NOT EXISTS `leave_early_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `request_date` date NOT NULL,
  `request_type` enum('late_arrival','early_departure') COLLATE utf8mb4_unicode_ci NOT NULL,
  `planned_time` time NOT NULL COMMENT 'Thời gian dự kiến đến/về',
  `actual_time` time DEFAULT NULL COMMENT 'Thời gian thực tế (sau khi check-in/out)',
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `approved_by` int DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `rejection_reason` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `approved_by` (`approved_by`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_request_date` (`request_date`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `leave_early_requests`
--

INSERT INTO `leave_early_requests` (`id`, `user_id`, `request_date`, `request_type`, `planned_time`, `actual_time`, `reason`, `status`, `approved_by`, `approved_at`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 1, '2025-11-30', 'late_arrival', '07:30:00', NULL, 'dbsdsdv', 'approved', 1, '2025-11-29 15:35:49', NULL, '2025-11-29 15:25:34', '2025-11-29 15:35:49');

-- --------------------------------------------------------

--
-- Table structure for table `leave_requests`
--

DROP TABLE IF EXISTS `leave_requests`;
CREATE TABLE IF NOT EXISTS `leave_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `type` enum('annual','sick','personal','maternity','paternity','unpaid') COLLATE utf8mb4_general_ci NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `reason` text COLLATE utf8mb4_general_ci NOT NULL,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_general_ci DEFAULT 'pending',
  `approver_id` int DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `attachment_url` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `days_requested` decimal(4,2) DEFAULT NULL,
  `half_day_type` enum('morning','afternoon','none') COLLATE utf8mb4_general_ci DEFAULT 'none',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `status` (`status`),
  KEY `start_end_date` (`start_date`,`end_date`),
  KEY `user_id` (`user_id`),
  KEY `approver_id` (`approver_id`),
  KEY `idx_leave_user_status` (`user_id`,`status`),
  KEY `idx_leave_dates` (`start_date`,`end_date`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `leave_requests`
--

INSERT INTO `leave_requests` (`id`, `user_id`, `type`, `start_date`, `end_date`, `reason`, `status`, `approver_id`, `approved_at`, `rejection_reason`, `attachment_url`, `days_requested`, `half_day_type`, `created_at`, `updated_at`) VALUES
(1, 1, 'annual', '2025-11-05', '2025-11-09', 'âccascac', 'rejected', 1, '2025-11-29 19:34:56', 'scsvsdv', '', NULL, 'none', '2025-11-01 17:06:12', '2025-11-29 19:34:56'),
(2, 2, 'annual', '2025-11-05', '2025-11-07', 'Nghỉ phép năm', 'approved', 1, '2025-11-01 03:00:00', NULL, 'https://example.com/leave_attachment.pdf', 3.00, 'none', '2025-11-01 17:15:43', '2025-11-01 17:15:43'),
(3, 3, 'sick', '2025-10-31', '2025-10-31', 'Ốm sốt', 'pending', NULL, NULL, NULL, NULL, 1.00, 'none', '2025-11-01 17:15:43', '2025-11-01 17:15:43'),
(4, 10, 'personal', '2025-11-10', '2025-11-11', 'Việc gia đình', 'rejected', 1, '2025-11-02 02:00:00', 'Không đủ lý do', NULL, 2.00, 'none', '2025-11-01 17:15:43', '2025-11-01 17:15:43'),
(5, 12, 'maternity', '2025-12-01', '2025-12-31', 'Nghỉ thai sản', 'approved', 1, '2025-11-15 07:00:00', NULL, 'https://example.com/maternity_doc.pdf', 31.00, 'none', '2025-11-01 17:15:43', '2025-11-01 17:15:43'),
(6, 13, 'unpaid', '2025-11-03', '2025-11-04', 'Nghỉ không lương', 'approved', 1, '2025-11-01 18:08:49', NULL, NULL, 2.00, 'none', '2025-11-01 17:15:43', '2025-11-01 18:08:49'),
(7, 1, 'sick', '2025-11-03', '2025-11-05', 'scasasc', 'pending', NULL, NULL, NULL, '', NULL, 'none', '2025-11-01 17:54:46', '2025-11-01 17:54:46'),
(8, 1, 'sick', '2025-11-03', '2025-11-05', 'ấc', 'pending', NULL, NULL, NULL, '', NULL, 'none', '2025-11-01 17:55:09', '2025-11-01 17:55:09'),
(9, 1, 'sick', '2025-11-03', '2025-11-04', 'scsdcs', 'pending', NULL, NULL, NULL, '', NULL, 'none', '2025-11-01 17:57:29', '2025-11-01 17:57:29'),
(10, 1, 'sick', '2025-11-03', '2025-11-05', 'tôi bị bệnh', 'pending', NULL, NULL, NULL, '', NULL, 'none', '2025-11-01 18:00:14', '2025-11-01 18:00:14'),
(11, 1, 'annual', '2025-11-08', '2025-11-10', 'sfesf', 'approved', 1, '2025-11-07 05:28:29', NULL, '', NULL, 'none', '2025-11-07 05:28:15', '2025-11-07 05:28:29'),
(12, 1, 'annual', '2025-11-30', '2025-12-01', 'vhj', 'approved', NULL, '2025-11-29 19:35:02', NULL, '', 2.00, 'none', '2025-11-29 13:34:50', '2025-11-29 19:35:02'),
(13, 1, 'sick', '2025-12-01', '2025-12-03', 'gdh', 'pending', NULL, NULL, NULL, '', 3.00, 'none', '2025-11-29 19:25:29', '2025-11-29 19:25:29');

-- --------------------------------------------------------

--
-- Table structure for table `leave_types`
--

DROP TABLE IF EXISTS `leave_types`;
CREATE TABLE IF NOT EXISTS `leave_types` (
  `id` int NOT NULL AUTO_INCREMENT,
  `type` varchar(50) COLLATE utf8mb4_general_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_general_ci NOT NULL,
  `max_days` int DEFAULT '0',
  `requires_approval` tinyint(1) DEFAULT '1',
  `is_paid` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `type` (`type`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `leave_types`
--

INSERT INTO `leave_types` (`id`, `type`, `name`, `max_days`, `requires_approval`, `is_paid`, `created_at`, `updated_at`) VALUES
(1, 'annual', 'Nghỉ phép năm', 12, 1, 1, '2025-11-01 17:17:22', '2025-11-01 17:17:22'),
(2, 'sick', 'Nghỉ ốm', 30, 1, 1, '2025-11-01 17:17:22', '2025-11-01 17:17:22'),
(3, 'personal', 'Nghỉ việc riêng', 3, 1, 0, '2025-11-01 17:17:22', '2025-11-01 17:17:22'),
(4, 'maternity', 'Nghỉ thai sản', 180, 1, 1, '2025-11-01 17:17:22', '2025-11-01 17:17:22'),
(5, 'paternity', 'Nghỉ chăm vợ sinh', 5, 1, 1, '2025-11-01 17:17:22', '2025-11-01 17:17:22'),
(6, 'unpaid', 'Nghỉ không lương', 0, 1, 0, '2025-11-01 17:17:22', '2025-11-01 17:17:22'),
(7, 'compensatory', 'Nghỉ bù', 0, 1, 1, '2025-11-01 17:17:22', '2025-11-01 17:17:22');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `type` enum('info','warning','error','success') NOT NULL DEFAULT 'info',
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `data` json DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `read_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `idx_notifications_unread` (`user_id`,`is_read`),
  KEY `idx_notifications_type` (`type`)
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `type`, `title`, `message`, `data`, `is_read`, `read_at`, `expires_at`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 1, 'success', 'Import hoàn thành', 'Đã import 0 giao dịch, bỏ qua 20 giao dịch trùng lặp', '{\"created\": 0, \"skipped\": 20, \"source_file_id\": \"1758394527933-sample_transactions_20.xlsx\"}', 1, '2025-09-21 05:11:48', '2025-09-21 18:55:27', '2025-09-20 18:55:27', '2025-09-21 05:11:48', NULL),
(2, 1, 'warning', 'Thay đổi trạng thái người dùng', 'Trạng thái người dùng Pham Thi Viewer đã thay đổi từ inactive thành active', '{\"user_id\": \"4\", \"user_name\": \"Pham Thi Viewer\", \"new_status\": \"active\", \"old_status\": \"inactive\"}', 1, '2025-09-21 05:11:48', NULL, '2025-09-20 19:03:27', '2025-09-21 05:11:48', NULL),
(3, 3, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 1 giao dịch vào dự án/category', '{\"project_id\": 3, \"category_id\": 2, \"affected_count\": 1, \"transaction_ids\": [19]}', 0, NULL, NULL, '2025-09-21 03:21:18', '2025-09-21 03:21:18', NULL),
(4, 1, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 1 giao dịch vào dự án/category', '{\"project_id\": 2, \"category_id\": 2, \"affected_count\": 1, \"transaction_ids\": [2]}', 1, '2025-09-21 05:11:48', NULL, '2025-09-21 03:58:53', '2025-09-21 05:11:48', NULL),
(5, 1, 'info', 'Cập nhật thông tin dự án', 'Đã cập nhật thông tin dự án: Nguyên cứu phần mềm', '{\"project_id\": \"4\", \"project_name\": \"Nguyên cứu phần mềm\"}', 1, '2025-09-21 05:11:48', NULL, '2025-09-21 05:01:12', '2025-09-21 05:11:48', NULL),
(6, 1, 'warning', 'Thay đổi trạng thái dự án', 'Trạng thái dự án Nguyên cứu phần mềm đã thay đổi từ open thành closed', '{\"new_status\": \"closed\", \"old_status\": \"open\", \"project_id\": \"4\", \"project_name\": \"Nguyên cứu phần mềm\"}', 1, '2025-09-21 05:11:48', NULL, '2025-09-21 05:01:31', '2025-09-21 05:11:48', NULL),
(7, 1, 'warning', 'Thay đổi trạng thái dự án', 'Trạng thái dự án Nguyên cứu phần mềm đã thay đổi từ closed thành open', '{\"new_status\": \"open\", \"old_status\": \"closed\", \"project_id\": \"4\", \"project_name\": \"Nguyên cứu phần mềm\"}', 1, '2025-09-21 05:11:48', NULL, '2025-09-21 05:01:44', '2025-09-21 05:11:48', NULL),
(8, 1, 'warning', 'Thay đổi trạng thái dự án', 'Trạng thái dự án Nguyên cứu phần mềm đã thay đổi từ open thành closed', '{\"new_status\": \"closed\", \"old_status\": \"open\", \"project_id\": \"4\", \"project_name\": \"Nguyên cứu phần mềm\"}', 0, NULL, NULL, '2025-09-24 06:38:47', '2025-09-24 06:38:47', NULL),
(9, 1, 'warning', 'Thay đổi trạng thái dự án', 'Trạng thái dự án Nguyên cứu phần mềm đã thay đổi từ closed thành open', '{\"new_status\": \"open\", \"old_status\": \"closed\", \"project_id\": \"4\", \"project_name\": \"Nguyên cứu phần mềm\"}', 0, NULL, NULL, '2025-09-24 06:38:56', '2025-09-24 06:38:56', NULL),
(10, 1, 'success', 'Import hoàn thành', 'Đã import 0 giao dịch, bỏ qua 11 giao dịch trùng lặp', '{\"created\": 0, \"skipped\": 11, \"source_file_id\": \"1758695955849-HTN Profit H1 2025 draft - Copy.xlsx\"}', 0, NULL, '2025-09-25 06:39:15', '2025-09-24 06:39:15', '2025-09-24 06:39:15', NULL),
(11, 1, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 1 giao dịch vào dự án/category', '{\"project_id\": 2, \"category_id\": 1, \"affected_count\": 1, \"transaction_ids\": [29]}', 0, NULL, NULL, '2025-10-10 12:54:54', '2025-10-10 12:54:54', NULL),
(12, 2, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 1 giao dịch vào dự án/category', '{\"project_id\": 3, \"category_id\": 1, \"affected_count\": 1, \"transaction_ids\": [23]}', 0, NULL, NULL, '2025-10-10 13:11:20', '2025-10-10 13:11:20', NULL),
(13, 3, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 1 giao dịch vào dự án/category', '{\"project_id\": 3, \"category_id\": 1, \"affected_count\": 1, \"transaction_ids\": [18]}', 0, NULL, NULL, '2025-10-10 13:14:07', '2025-10-10 13:14:07', NULL),
(14, 1, 'info', 'Cập nhật thông tin người dùng', 'Đã cập nhật thông tin người dùng: Tran Thi Accountant', '{\"user_id\": \"2\", \"user_name\": \"Tran Thi Accountant\"}', 0, NULL, NULL, '2025-10-14 09:38:29', '2025-10-14 09:38:29', NULL),
(15, 1, 'info', 'Cập nhật thông tin người dùng', 'Đã cập nhật thông tin người dùng: Tran Thi Accountant', '{\"user_id\": \"2\", \"user_name\": \"Tran Thi Accountant\"}', 0, NULL, NULL, '2025-10-14 09:38:45', '2025-10-14 09:38:45', NULL),
(16, 1, 'info', 'Cập nhật thông tin người dùng', 'Đã cập nhật thông tin người dùng: Phước', '{\"user_id\": \"8\", \"user_name\": \"Phước\"}', 0, NULL, NULL, '2025-10-14 09:40:02', '2025-10-14 09:40:02', NULL),
(17, 1, 'info', 'Cập nhật thông tin người dùng', 'Đã cập nhật thông tin người dùng: Phước', '{\"user_id\": \"8\", \"user_name\": \"Phước\"}', 0, NULL, NULL, '2025-10-14 09:42:43', '2025-10-14 09:42:43', NULL),
(18, 1, 'info', 'Cập nhật thông tin người dùng', 'Đã cập nhật thông tin người dùng: Phước', '{\"user_id\": \"8\", \"user_name\": \"Phước\"}', 0, NULL, NULL, '2025-10-14 09:58:12', '2025-10-14 09:58:12', NULL),
(19, 1, 'info', 'Cập nhật thông tin người dùng', 'Đã cập nhật thông tin người dùng: Phước', '{\"user_id\": \"8\", \"user_name\": \"Phước\"}', 0, NULL, NULL, '2025-10-14 10:05:35', '2025-10-14 10:05:35', NULL),
(20, 1, 'info', 'Cập nhật thông tin người dùng', 'Đã cập nhật thông tin người dùng: Phước', '{\"user_id\": \"8\", \"user_name\": \"Phước\"}', 0, NULL, NULL, '2025-10-14 10:06:34', '2025-10-14 10:06:34', NULL),
(21, 1, 'success', 'Tạo người dùng mới', 'Đã tạo người dùng mới: abc', '{\"user_id\": 9, \"user_name\": \"abc\", \"user_email\": \"123@gmail.com\"}', 0, NULL, NULL, '2025-10-16 17:24:28', '2025-10-16 17:24:28', NULL),
(22, 1, 'success', 'Import hoàn thành', 'Đã import 15 giao dịch, bỏ qua 0 giao dịch trùng lặp', '{\"created\": 15, \"skipped\": 0, \"source_file_id\": \"1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-10-22 14:28:01', '2025-10-21 14:28:01', '2025-10-21 14:28:01', NULL),
(23, 1, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 3 giao dịch vào dự án/category', '{\"project_id\": 3, \"category_id\": 3, \"affected_count\": 3, \"transaction_ids\": [56, 55, 54]}', 0, NULL, NULL, '2025-10-21 14:28:31', '2025-10-21 14:28:31', NULL),
(24, 1, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 2 giao dịch vào dự án/category', '{\"project_id\": 4, \"category_id\": 1, \"affected_count\": 2, \"transaction_ids\": [18, 52]}', 0, NULL, NULL, '2025-10-21 14:42:08', '2025-10-21 14:42:08', NULL),
(25, 1, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 2 giao dịch vào dự án/category', '{\"project_id\": 4, \"category_id\": 3, \"affected_count\": 2, \"transaction_ids\": [49, 48]}', 0, NULL, NULL, '2025-10-21 15:20:17', '2025-10-21 15:20:17', NULL),
(26, 1, 'success', 'Import hoàn thành', 'Đã import 4 giao dịch, bỏ qua 11 giao dịch trùng lặp', '{\"created\": 4, \"skipped\": 11, \"source_file_id\": \"1761064585221-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-10-22 16:36:25', '2025-10-21 16:36:25', '2025-10-21 16:36:25', NULL),
(27, 1, 'success', 'Import hoàn thành', 'Đã import 4 giao dịch, bỏ qua 11 giao dịch trùng lặp', '{\"created\": 4, \"skipped\": 11, \"source_file_id\": \"1761064602875-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-10-22 16:36:42', '2025-10-21 16:36:42', '2025-10-21 16:36:42', NULL),
(28, 1, 'success', 'Import hoàn thành', 'Đã import 4 giao dịch, bỏ qua 11 giao dịch trùng lặp', '{\"created\": 4, \"skipped\": 11, \"source_file_id\": \"1761064892259-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-10-22 16:41:32', '2025-10-21 16:41:32', '2025-10-21 16:41:32', NULL),
(29, 1, 'success', 'Import hoàn thành', 'Đã import 15 giao dịch, bỏ qua 0 giao dịch trùng lặp', '{\"created\": 15, \"skipped\": 0, \"source_file_id\": \"1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-10-22 16:49:33', '2025-10-21 16:49:33', '2025-10-21 16:49:33', NULL),
(30, 1, 'success', 'Import hoàn thành', 'Đã import 0 giao dịch, bỏ qua 15 giao dịch trùng lặp', '{\"created\": 0, \"skipped\": 15, \"source_file_id\": \"1761065383316-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-10-22 16:49:43', '2025-10-21 16:49:43', '2025-10-21 16:49:43', NULL),
(31, 1, 'success', 'Import hoàn thành', 'Đã import 0 giao dịch, bỏ qua 15 giao dịch trùng lặp', '{\"created\": 0, \"skipped\": 15, \"source_file_id\": \"1761229314005-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-10-24 14:21:54', '2025-10-23 14:21:54', '2025-10-23 14:21:54', NULL),
(32, 1, 'success', 'Import hoàn thành', 'Đã import 1 giao dịch, bỏ qua 15 giao dịch trùng lặp', '{\"created\": 1, \"skipped\": 15, \"source_file_id\": \"1762493649638-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-11-08 05:34:09', '2025-11-07 05:34:09', '2025-11-07 05:34:09', NULL),
(33, 1, 'success', 'Import hoàn thành', 'Đã import 0 giao dịch, bỏ qua 16 giao dịch trùng lặp', '{\"created\": 0, \"skipped\": 16, \"source_file_id\": \"1762493971656-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-11-08 05:39:31', '2025-11-07 05:39:31', '2025-11-07 05:39:31', NULL),
(34, 1, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 2 giao dịch vào dự án/category', '{\"project_id\": 2, \"category_id\": null, \"affected_count\": 2, \"transaction_ids\": [30, 23]}', 0, NULL, NULL, '2025-11-07 05:40:00', '2025-11-07 05:40:00', NULL),
(35, 1, 'success', 'Import hoàn thành', 'Đã import 0 giao dịch, bỏ qua 16 giao dịch trùng lặp', '{\"created\": 0, \"skipped\": 16, \"source_file_id\": \"1762494751437-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-11-08 05:52:31', '2025-11-07 05:52:31', '2025-11-07 05:52:31', NULL),
(36, 1, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 2 giao dịch vào dự án/category', '{\"project_id\": 2, \"category_id\": null, \"affected_count\": 2, \"transaction_ids\": [22, 21]}', 0, NULL, NULL, '2025-11-07 05:52:49', '2025-11-07 05:52:49', NULL),
(37, 1, 'success', 'Import hoàn thành', 'Đã import 1 giao dịch, bỏ qua 15 giao dịch trùng lặp', '{\"created\": 1, \"skipped\": 15, \"source_file_id\": \"1763881220630-26826826898_SAOKE_TK_20250401-20250430.xlsx\"}', 0, NULL, '2025-11-24 07:00:20', '2025-11-23 07:00:20', '2025-11-23 07:00:20', NULL),
(38, 1, 'success', 'Gán giao dịch hàng loạt', 'Đã gán 2 giao dịch vào dự án/category', '{\"project_id\": 3, \"category_id\": null, \"affected_count\": 2, \"transaction_ids\": [30, 84]}', 0, NULL, NULL, '2025-11-23 08:00:34', '2025-11-23 08:00:34', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `overtime_requests`
--

DROP TABLE IF EXISTS `overtime_requests`;
CREATE TABLE IF NOT EXISTS `overtime_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `hours` decimal(4,2) NOT NULL,
  `reason` text COLLATE utf8mb4_general_ci NOT NULL,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_general_ci DEFAULT 'pending',
  `approver_id` int DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `rejection_reason` text COLLATE utf8mb4_general_ci,
  `attendance_record_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_overtime_user` (`user_id`),
  KEY `idx_overtime_date` (`date`),
  KEY `idx_overtime_status` (`status`),
  KEY `fk_overtime_approver` (`approver_id`),
  KEY `fk_overtime_attendance` (`attendance_record_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `overtime_requests`
--

INSERT INTO `overtime_requests` (`id`, `user_id`, `date`, `start_time`, `end_time`, `hours`, `reason`, `status`, `approver_id`, `approved_at`, `rejection_reason`, `attendance_record_id`, `created_at`, `updated_at`) VALUES
(1, 2, '2025-11-01', '18:00:00', '21:00:00', 3.00, 'Hoàn thành dự án gấp', 'approved', 1, '2025-11-01 03:00:00', NULL, 2, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(2, 3, '2025-11-02', '18:00:00', '20:00:00', 2.00, 'Xử lý lỗi khẩn cấp', 'approved', 1, '2025-11-02 02:00:00', NULL, 3, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(3, 10, '2025-11-03', '18:00:00', '22:00:00', 4.00, 'Deploy hệ thống', 'pending', NULL, NULL, NULL, 4, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(4, 12, '2025-11-05', '18:00:00', '19:30:00', 1.50, 'Hỗ trợ khách hàng', 'rejected', 1, '2025-11-05 08:00:00', NULL, 6, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(5, 13, '2025-11-06', '18:00:00', '21:00:00', 3.00, 'Training nhân viên mới', 'approved', 2, '2025-11-06 03:00:00', NULL, 7, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(6, 14, '2025-11-07', '06:00:00', '08:00:00', 2.00, 'Tăng ca ca đêm', 'approved', 1, '2025-11-07 01:00:00', NULL, 8, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(7, 15, '2025-11-08', '18:00:00', '20:00:00', 2.00, 'Hoàn thành báo cáo', 'pending', NULL, NULL, NULL, 9, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(8, 16, '2025-11-09', '18:00:00', '22:00:00', 4.00, 'Chuẩn bị presentation', 'rejected', 2, '2025-11-09 09:00:00', NULL, 10, '2025-11-22 16:31:29', '2025-11-22 16:31:29');

-- --------------------------------------------------------

--
-- Table structure for table `partners`
--

DROP TABLE IF EXISTS `partners`;
CREATE TABLE IF NOT EXISTS `partners` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(200) NOT NULL,
  `type` enum('eu','partner','supplier') NOT NULL,
  `tax_code` varchar(50) DEFAULT NULL,
  `contact_info` text,
  `tags` json DEFAULT NULL,
  `tag_search` varchar(200) GENERATED ALWAYS AS (json_unquote(json_extract(`tags`,_utf8mb4'$[0]'))) STORED,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_tag_search` (`tag_search`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `partners`
--

INSERT INTO `partners` (`id`, `name`, `type`, `tax_code`, `contact_info`, `tags`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Công ty TNHH Alpha', 'partner', '123456789', 'alpha@example.com, 0901234567', '[\"domestic\", \"tech\"]', '2025-09-01 07:00:00', '2025-09-01 07:00:00', NULL),
(2, 'Beta Corporation', 'supplier', '987654321', 'beta@example.com, 0909876543', '[\"international\", \"manufacturing\"]', '2025-09-02 03:00:00', '2025-09-02 03:00:00', NULL),
(3, 'EU Fund Org', 'eu', NULL, 'eu@example.com, 0912345678', '[\"eu_fund\"]', '2025-09-03 04:00:00', '2025-09-03 04:00:00', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `payroll_components`
--

DROP TABLE IF EXISTS `payroll_components`;
CREATE TABLE IF NOT EXISTS `payroll_components` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Unique code: BASIC_SALARY, LUNCH_ALLOWANCE, etc.',
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Display name',
  `type` enum('income','deduction') COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Income or Deduction',
  `category` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'basic, allowance, bonus, insurance, tax, penalty',
  `calculation_method` enum('fixed','percentage','formula') COLLATE utf8mb4_unicode_ci DEFAULT 'fixed',
  `default_value` decimal(15,2) DEFAULT '0.00' COMMENT 'Default amount or percentage',
  `formula` text COLLATE utf8mb4_unicode_ci COMMENT 'Calculation formula if method=formula',
  `is_taxable` tinyint(1) DEFAULT '1' COMMENT 'Include in taxable income',
  `is_active` tinyint(1) DEFAULT '1',
  `display_order` int DEFAULT '0',
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `idx_type` (`type`),
  KEY `idx_category` (`category`),
  KEY `idx_active` (`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Payroll component configuration for income and deductions';

--
-- Dumping data for table `payroll_components`
--

INSERT INTO `payroll_components` (`id`, `code`, `name`, `type`, `category`, `calculation_method`, `default_value`, `formula`, `is_taxable`, `is_active`, `display_order`, `description`, `created_at`, `updated_at`) VALUES
(1, 'BASIC_SALARY', 'Lương cơ bản', 'income', 'basic', 'fixed', 1111111.00, NULL, 1, 1, 1, NULL, '2025-11-30 02:45:23', '2025-11-29 20:35:28'),
(2, 'LUNCH_ALLOWANCE', 'Phụ cấp ăn trưa', 'income', 'allowance', 'fixed', 730000.00, NULL, 1, 1, 2, NULL, '2025-11-30 02:45:23', '2025-11-30 02:45:23'),
(3, 'TRANSPORT_ALLOWANCE', 'Phụ cấp xăng xe', 'income', 'allowance', 'fixed', 500000.00, NULL, 1, 1, 3, NULL, '2025-11-30 02:45:23', '2025-11-30 02:45:23'),
(4, 'PHONE_ALLOWANCE', 'Phụ cấp điện thoại', 'income', 'allowance', 'fixed', 200000.00, NULL, 1, 1, 4, NULL, '2025-11-30 02:45:23', '2025-11-30 02:45:23'),
(5, 'HOUSING_ALLOWANCE', 'Phụ cấp nhà ở', 'income', 'allowance', 'fixed', 1000000.00, NULL, 1, 1, 5, NULL, '2025-11-30 02:45:23', '2025-11-30 02:45:23'),
(6, 'OVERTIME_PAY', 'Tiền tăng ca', 'income', 'overtime', 'formula', 0.00, NULL, 1, 1, 6, NULL, '2025-11-30 02:45:23', '2025-11-30 02:45:23'),
(7, 'KPI_BONUS', 'Thưởng KPI', 'income', 'bonus', 'fixed', 0.00, NULL, 1, 1, 7, NULL, '2025-11-30 02:45:23', '2025-11-30 02:45:23'),
(8, 'PROJECT_BONUS', 'Thưởng dự án', 'income', 'bonus', 'fixed', 0.00, NULL, 1, 1, 8, NULL, '2025-11-30 02:45:23', '2025-11-30 02:45:23'),
(9, 'HOLIDAY_BONUS', 'Thưởng lễ tết', 'income', 'bonus', 'fixed', 0.00, NULL, 1, 1, 9, NULL, '2025-11-30 02:45:23', '2025-11-30 02:45:23'),
(10, 'SOCIAL_INSURANCE', 'Bảo hiểm xã hội', 'deduction', 'insurance', 'percentage', 8.00, NULL, 0, 1, 10, NULL, '2025-11-30 02:45:23', '2025-11-30 03:20:47'),
(11, 'HEALTH_INSURANCE', 'Bảo hiểm y tế', 'deduction', 'insurance', 'percentage', 1.50, NULL, 0, 1, 11, NULL, '2025-11-30 02:45:23', '2025-11-30 03:20:47'),
(12, 'UNEMPLOYMENT_INSURANCE', 'Bảo hiểm thất nghiệp', 'deduction', 'insurance', 'percentage', 1.00, NULL, 0, 1, 12, NULL, '2025-11-30 02:45:23', '2025-11-30 03:20:47'),
(13, 'PERSONAL_TAX', 'Thuế thu nhập cá nhân', 'deduction', 'tax', 'formula', 0.00, NULL, 0, 1, 13, NULL, '2025-11-30 02:45:23', '2025-11-30 03:20:47'),
(15, 'ADVANCE_PAYMENT', 'Tạm ứng', 'deduction', 'advance', 'fixed', 0.00, NULL, 0, 1, 15, NULL, '2025-11-30 02:45:23', '2025-11-30 02:45:23'),
(16, 'DISCIPLINE_PENALTY', 'Phạt kỷ luật', 'deduction', 'penalty', 'fixed', 0.00, NULL, 0, 1, 16, NULL, '2025-11-30 02:45:23', '2025-11-30 02:45:23');

-- --------------------------------------------------------

--
-- Table structure for table `payroll_records`
--

DROP TABLE IF EXISTS `payroll_records`;
CREATE TABLE IF NOT EXISTS `payroll_records` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `month` int NOT NULL,
  `total_working_days` decimal(5,2) DEFAULT '0.00',
  `total_overtime_hours` decimal(6,2) DEFAULT '0.00',
  `year` int NOT NULL,
  `base_salary` decimal(12,2) DEFAULT '0.00',
  `overtime_amount` decimal(12,2) DEFAULT '0.00',
  `bonus_amount` decimal(12,2) DEFAULT '0.00',
  `allowances` json DEFAULT NULL COMMENT 'Phụ cấp {transport, meal, etc.}',
  `deductions` json DEFAULT NULL COMMENT 'Khấu trừ {absent, insurance, tax, etc.}',
  `tax_amount` decimal(12,2) DEFAULT '0.00',
  `insurance_amount` decimal(12,2) DEFAULT '0.00',
  `total_pay` decimal(12,2) DEFAULT '0.00',
  `income_breakdown` json DEFAULT NULL COMMENT 'JSON breakdown of income components',
  `deduction_breakdown` json DEFAULT NULL COMMENT 'JSON breakdown of deduction components',
  `status` enum('draft','calculated','approved','paid') COLLATE utf8mb4_general_ci DEFAULT 'draft',
  `locked_at` datetime DEFAULT NULL,
  `locked_by` int DEFAULT NULL,
  `approved_by` int DEFAULT NULL,
  `paid_at` datetime DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `payment_date` timestamp NULL DEFAULT NULL,
  `bank_account` varchar(50) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_general_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_month_year` (`user_id`,`month`,`year`),
  KEY `month_year` (`month`,`year`),
  KEY `status` (`status`),
  KEY `idx_payroll_user_period` (`user_id`,`month`,`year`),
  KEY `idx_payroll_status` (`status`),
  KEY `fk_payroll_approver` (`approved_by`)
) ENGINE=InnoDB AUTO_INCREMENT=209 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `payroll_records`
--

INSERT INTO `payroll_records` (`id`, `user_id`, `month`, `total_working_days`, `total_overtime_hours`, `year`, `base_salary`, `overtime_amount`, `bonus_amount`, `allowances`, `deductions`, `tax_amount`, `insurance_amount`, `total_pay`, `income_breakdown`, `deduction_breakdown`, `status`, `locked_at`, `locked_by`, `approved_by`, `paid_at`, `approved_at`, `payment_date`, `bank_account`, `notes`, `created_at`, `updated_at`) VALUES
(195, 1, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(196, 2, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(197, 3, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(198, 4, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(199, 5, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(200, 8, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(201, 10, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(202, 11, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(203, 12, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(204, 13, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(205, 14, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(206, 15, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(207, 16, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05'),
(208, 18, 10, 0.00, 0.00, 2025, 15000000.00, 0.00, 0.00, NULL, NULL, 0.00, 0.00, 14855000.00, NULL, NULL, '', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-29 20:27:27', '2025-11-29 20:31:05');

-- --------------------------------------------------------

--
-- Table structure for table `performance_criteria`
--

DROP TABLE IF EXISTS `performance_criteria`;
CREATE TABLE IF NOT EXISTS `performance_criteria` (
  `id` int NOT NULL AUTO_INCREMENT,
  `review_id` int NOT NULL,
  `criterion_name` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `criterion_weight` decimal(5,2) DEFAULT '0.00' COMMENT 'Trọng số %',
  `rating` decimal(3,2) DEFAULT NULL COMMENT 'Điểm từ 0-5',
  `comments` text COLLATE utf8mb4_general_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_criteria_review` (`review_id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `performance_criteria`
--

INSERT INTO `performance_criteria` (`id`, `review_id`, `criterion_name`, `criterion_weight`, `rating`, `comments`, `created_at`, `updated_at`) VALUES
(1, 1, 'Chuyên môn kỹ thuật', 30.00, 4.50, 'Thành thạo các phần mềm kế toán', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(2, 1, 'Độ chính xác', 25.00, 5.00, 'Không có sai sót trong báo cáo tài chính', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(3, 1, 'Tinh thần làm việc', 20.00, 4.50, 'Luôn hoàn thành đúng deadline', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(4, 1, 'Làm việc nhóm', 15.00, 4.00, 'Hợp tác tốt với các phòng ban', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(5, 1, 'Sáng tạo', 10.00, 4.00, 'Đề xuất cải tiến quy trình', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(6, 2, 'Quản lý dự án', 35.00, 4.50, 'Điều phối team hiệu quả', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(7, 2, 'Kỹ năng lãnh đạo', 25.00, 4.00, 'Truyền cảm hứng cho team', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(8, 2, 'Kỹ năng giao tiếp', 20.00, 4.00, 'Giao tiếp rõ ràng với stakeholders', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(9, 2, 'Giải quyết vấn đề', 20.00, 4.50, 'Xử lý tốt các vấn đề phát sinh', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(10, 3, 'Kiến thức HR', 30.00, 5.00, 'Hiểu biết sâu về HR processes', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(11, 3, 'Xử lý công việc', 25.00, 4.80, 'Giải quyết vấn đề nhân sự hiệu quả', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(12, 3, 'Kỹ năng giao tiếp', 25.00, 4.50, 'Giao tiếp tốt với nhân viên', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(13, 3, 'Tinh thần phục vụ', 20.00, 5.00, 'Luôn sẵn sàng hỗ trợ', '2025-11-22 16:31:29', '2025-11-22 16:31:29');

-- --------------------------------------------------------

--
-- Table structure for table `performance_reviews`
--

DROP TABLE IF EXISTS `performance_reviews`;
CREATE TABLE IF NOT EXISTS `performance_reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `reviewer_id` int NOT NULL,
  `review_period_start` date NOT NULL,
  `review_period_end` date NOT NULL,
  `review_type` enum('probation','quarterly','annual','project_based') COLLATE utf8mb4_general_ci NOT NULL,
  `overall_rating` decimal(3,2) DEFAULT NULL COMMENT 'Điểm từ 0-5',
  `strengths` text COLLATE utf8mb4_general_ci,
  `areas_for_improvement` text COLLATE utf8mb4_general_ci,
  `goals` text COLLATE utf8mb4_general_ci COMMENT 'Mục tiêu cho kỳ tiếp theo',
  `comments` text COLLATE utf8mb4_general_ci,
  `status` enum('draft','submitted','reviewed','approved') COLLATE utf8mb4_general_ci DEFAULT 'draft',
  `submitted_at` timestamp NULL DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `approved_by` int DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reviews_user` (`user_id`),
  KEY `idx_reviews_reviewer` (`reviewer_id`),
  KEY `idx_reviews_period` (`review_period_start`,`review_period_end`),
  KEY `fk_reviews_approver` (`approved_by`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `performance_reviews`
--

INSERT INTO `performance_reviews` (`id`, `user_id`, `reviewer_id`, `review_period_start`, `review_period_end`, `review_type`, `overall_rating`, `strengths`, `areas_for_improvement`, `goals`, `comments`, `status`, `submitted_at`, `reviewed_at`, `approved_by`, `approved_at`, `created_at`, `updated_at`) VALUES
(1, 2, 1, '2025-01-01', '2025-03-31', 'quarterly', 4.50, 'Kỹ năng kế toán tốt, tỉ mỉ, chính xác', 'Cần cải thiện kỹ năng giao tiếp', 'Học thêm về phân tích tài chính, tham gia khóa communication', 'Nhân viên xuất sắc', 'approved', '2025-04-05 01:00:00', '2025-04-10 03:00:00', 1, '2025-04-12 07:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(2, 3, 1, '2025-01-01', '2025-03-31', 'quarterly', 4.20, 'Quản lý dự án tốt, có tầm nhìn', 'Cần cải thiện kỹ năng quản lý thời gian', 'Hoàn thành PMP certification', 'Làm việc hiệu quả', 'approved', '2025-04-06 02:00:00', '2025-04-11 04:00:00', 1, '2025-04-13 08:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(3, 10, 1, '2025-07-01', '2025-09-30', 'quarterly', 4.80, 'Kỹ năng HR tốt, nhiệt tình', 'Cần học thêm về Labor Law', 'Cập nhật kiến thức luật lao động mới', 'Rất xuất sắc', 'approved', '2025-10-02 01:00:00', '2025-10-05 03:00:00', 1, '2025-10-07 07:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(4, 12, 3, '2025-04-01', '2025-06-30', 'quarterly', 3.80, 'Code clean, làm việc chăm chỉ', 'Cần cải thiện kỹ năng debug', 'Học design patterns, tham gia code review nhiều hơn', 'Tiến bộ tốt', 'reviewed', '2025-07-03 02:00:00', '2025-07-08 04:00:00', NULL, NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(5, 14, 3, '2025-01-01', '2025-03-31', 'probation', 3.50, 'Nhiệt tình học hỏi, tiếp thu nhanh', 'Thiếu kinh nghiệm, cần mentor', 'Hoàn thành các project nhỏ, học framework mới', 'Đạt yêu cầu thử việc', 'approved', '2025-03-25 01:00:00', '2025-03-28 03:00:00', 1, '2025-03-30 07:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(6, 15, 11, '2025-04-01', '2025-06-30', 'quarterly', 4.00, 'Kỹ năng bán hàng tốt, đạt target', 'Cần cải thiện customer relationship', 'Tăng customer retention rate lên 20%', 'Hoàn thành tốt', 'approved', '2025-07-02 02:00:00', '2025-07-06 04:00:00', 1, '2025-07-08 08:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29');

-- --------------------------------------------------------

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
CREATE TABLE IF NOT EXISTS `projects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `name` varchar(200) NOT NULL,
  `eu_id` int DEFAULT NULL,
  `pm_user_id` int DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status` enum('open','closed') DEFAULT 'open',
  `budget_amount` decimal(18,2) DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `eu_id` (`eu_id`),
  KEY `pm_user_id` (`pm_user_id`),
  KEY `idx_projects_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `projects`
--

INSERT INTO `projects` (`id`, `code`, `name`, `eu_id`, `pm_user_id`, `start_date`, `end_date`, `status`, `budget_amount`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'PRJ001', 'Dự án phát triển phần mềm', 3, 3, '2025-01-01', '2025-12-31', 'open', 500000000.00, '2025-09-01 08:00:00', '2025-09-01 08:00:00', NULL),
(2, 'PRJ002', 'Dự án marketing số', NULL, 3, '2025-02-01', '2025-11-30', 'open', 200000000.00, '2025-09-02 02:00:00', '2025-09-02 02:00:00', NULL),
(3, 'PRJ003', 'Dự án nghiên cứu AI', 3, 3, '2025-03-01', '2026-03-01', 'open', 1000000000.00, '2025-09-03 03:00:00', '2025-09-03 03:00:00', NULL),
(4, 'PRJ004', 'Nguyên cứu phần mềm', NULL, 3, '2025-09-21', '2025-09-30', 'open', 1000000.00, '2025-09-20 19:00:47', '2025-09-24 06:38:56', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `project_budgets`
--

DROP TABLE IF EXISTS `project_budgets`;
CREATE TABLE IF NOT EXISTS `project_budgets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `category_id` int DEFAULT NULL,
  `amount` decimal(18,2) NOT NULL,
  `period` enum('monthly','quarterly','yearly') DEFAULT 'yearly',
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `metadata` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `project_id` (`project_id`),
  KEY `category_id` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `project_budgets`
--

INSERT INTO `project_budgets` (`id`, `project_id`, `category_id`, `amount`, `period`, `start_date`, `end_date`, `metadata`, `created_at`, `updated_at`) VALUES
(1, 1, 2, 100000000.00, 'yearly', '2025-01-01', '2025-12-31', '{\"note\": \"Ngân sách văn phòng\"}', '2025-09-01 09:00:00', '2025-09-01 09:00:00'),
(2, 1, 4, 200000000.00, 'yearly', '2025-01-01', '2025-12-31', '{\"note\": \"Ngân sách nhân sự\"}', '2025-09-01 09:05:00', '2025-09-01 09:05:00'),
(3, 2, 5, 150000000.00, 'quarterly', '2025-02-01', '2025-04-30', '{\"note\": \"Ngân sách quảng cáo\"}', '2025-09-02 03:00:00', '2025-09-02 03:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `rewards_recognitions`
--

DROP TABLE IF EXISTS `rewards_recognitions`;
CREATE TABLE IF NOT EXISTS `rewards_recognitions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `reward_type` enum('employee_of_month','performance_bonus','achievement_award','certificate','other') COLLATE utf8mb4_general_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `award_date` date NOT NULL,
  `monetary_value` decimal(12,2) DEFAULT '0.00',
  `awarded_by` int NOT NULL,
  `certificate_url` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `public_announcement` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `applied_to_payroll` tinyint(1) DEFAULT '0' COMMENT 'Đã áp dụng vào lương chưa',
  `payroll_record_id` int DEFAULT NULL COMMENT 'ID bảng lương đã áp dụng',
  PRIMARY KEY (`id`),
  KEY `idx_rewards_user` (`user_id`),
  KEY `idx_rewards_date` (`award_date`),
  KEY `fk_rewards_awarder` (`awarded_by`),
  KEY `payroll_record_id` (`payroll_record_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `rewards_recognitions`
--

INSERT INTO `rewards_recognitions` (`id`, `user_id`, `reward_type`, `title`, `description`, `award_date`, `monetary_value`, `awarded_by`, `certificate_url`, `public_announcement`, `created_at`, `updated_at`, `applied_to_payroll`, `payroll_record_id`) VALUES
(1, 2, 'employee_of_month', 'Nhân viên xuất sắc tháng 9/2025', 'Hoàn thành tốt công việc, báo cáo tài chính chính xác', '2025-09-30', 3000000.00, 1, 'https://example.com/awards/emp_month_202509_u2.pdf', 1, '2025-11-22 16:31:30', '2025-11-22 16:31:30', 0, NULL),
(2, 3, 'performance_bonus', 'Thưởng hoàn thành dự án PRJ001', 'Hoàn thành dự án đúng deadline và chất lượng', '2025-08-15', 10000000.00, 1, NULL, 1, '2025-11-22 16:31:30', '2025-11-22 16:31:30', 0, NULL),
(3, 10, 'achievement_award', 'Giải thưởng HR xuất sắc 2025', 'Đóng góp tích cực cho phát triển nhân sự', '2025-10-15', 5000000.00, 1, 'https://example.com/awards/hr_award_2025_u10.pdf', 1, '2025-11-22 16:31:30', '2025-11-22 16:31:30', 0, NULL),
(4, 12, 'certificate', 'Giấy khen hoàn thành thử việc', 'Hoàn thành xuất sắc thời gian thử việc', '2025-03-31', 1000000.00, 1, 'https://example.com/awards/probation_u12.pdf', 0, '2025-11-22 16:31:30', '2025-11-22 16:31:30', 0, NULL),
(5, 13, 'employee_of_month', 'Nhân viên xuất sắc tháng 7/2025', 'Code quality tốt, hỗ trợ team hiệu quả', '2025-07-31', 3000000.00, 1, 'https://example.com/awards/emp_month_202507_u13.pdf', 1, '2025-11-22 16:31:30', '2025-11-22 16:31:30', 0, NULL),
(6, 15, 'performance_bonus', 'Thưởng doanh số Q2/2025', 'Đạt 150% chỉ tiêu doanh số', '2025-07-10', 8000000.00, 1, NULL, 1, '2025-11-22 16:31:30', '2025-11-22 16:31:30', 0, NULL),
(7, 3, 'achievement_award', 'Giải thưởng quản lý dự án tốt nhất', 'Quản lý nhiều dự án thành công', '2025-06-30', 7000000.00, 1, 'https://example.com/awards/pm_award_u3.pdf', 1, '2025-11-22 16:31:30', '2025-11-22 16:31:30', 0, NULL),
(8, 2, 'performance_bonus', 'Thưởng cuối năm 2024', 'Hoàn thành xuất sắc công việc năm 2024', '2024-12-31', 15000000.00, 1, NULL, 0, '2025-11-22 16:31:30', '2025-11-22 16:31:30', 0, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `rules`
--

DROP TABLE IF EXISTS `rules`;
CREATE TABLE IF NOT EXISTS `rules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `priority` int NOT NULL,
  `pattern_to_match` text NOT NULL,
  `field_to_match` enum('description','counterparty','amount','ref_no') NOT NULL,
  `match_type` enum('keyword','regex') DEFAULT 'keyword',
  `assign_project_id` int DEFAULT NULL,
  `assign_category_id` int DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `assign_project_id` (`assign_project_id`),
  KEY `assign_category_id` (`assign_category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `rules`
--

INSERT INTO `rules` (`id`, `priority`, `pattern_to_match`, `field_to_match`, `match_type`, `assign_project_id`, `assign_category_id`, `is_active`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 1, 'Thanh toán hợp đồng', 'ref_no', 'keyword', 1, 1, 1, '2025-09-01 14:00:00', '2025-09-21 03:43:48', NULL),
(2, 2, 'marketing', 'description', 'keyword', 2, 5, 1, '2025-09-02 08:00:00', '2025-09-02 08:00:00', NULL),
(3, 3, '^REF[0-9]{3}$', 'ref_no', 'regex', 3, 1, 1, '2025-09-03 09:00:00', '2025-09-20 18:58:55', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `salary_adjustments`
--

DROP TABLE IF EXISTS `salary_adjustments`;
CREATE TABLE IF NOT EXISTS `salary_adjustments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `adjustment_type` enum('raise','bonus','promotion','demotion','adjustment') COLLATE utf8mb4_general_ci NOT NULL,
  `old_salary` decimal(12,2) NOT NULL,
  `new_salary` decimal(12,2) NOT NULL,
  `adjustment_amount` decimal(12,2) NOT NULL,
  `adjustment_percentage` decimal(5,2) DEFAULT NULL,
  `effective_date` date NOT NULL,
  `reason` text COLLATE utf8mb4_general_ci,
  `notes` text COLLATE utf8mb4_general_ci,
  `approved_by` int DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_salary_adjustments_user` (`user_id`),
  KEY `idx_salary_adjustments_date` (`effective_date`),
  KEY `fk_salary_approver` (`approved_by`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `salary_adjustments`
--

INSERT INTO `salary_adjustments` (`id`, `user_id`, `adjustment_type`, `old_salary`, `new_salary`, `adjustment_amount`, `adjustment_percentage`, `effective_date`, `reason`, `notes`, `approved_by`, `approved_at`, `created_at`, `updated_at`) VALUES
(1, 2, 'raise', 15000000.00, 17000000.00, 2000000.00, 13.33, '2025-04-01', 'Tăng lương định kỳ do hiệu suất tốt', 'Đánh giá Q1 xuất sắc', 1, '2025-03-25 03:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(2, 3, 'raise', 18000000.00, 20000000.00, 2000000.00, 11.11, '2025-05-01', 'Tăng lương do thăng chức', 'Từ PM lên Senior PM', 1, '2025-04-20 07:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(3, 10, 'bonus', 16000000.00, 16000000.00, 5000000.00, 0.00, '2025-07-15', 'Thưởng hiệu suất Q2', 'Hoàn thành KPI vượt mức', 1, '2025-07-10 04:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(4, 12, 'raise', 10000000.00, 11000000.00, 1000000.00, 10.00, '2025-07-01', 'Tăng lương sau thử việc', 'Qua thử việc với kết quả tốt', 1, '2025-06-25 08:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(5, 13, 'promotion', 12000000.00, 15000000.00, 3000000.00, 25.00, '2025-08-01', 'Thăng chức lên Team Lead', 'Có khả năng lãnh đạo tốt', 1, '2025-07-28 09:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(6, 14, 'adjustment', 8000000.00, 8500000.00, 500000.00, 6.25, '2025-06-01', 'Điều chỉnh lương do lạm phát', 'Điều chỉnh chung toàn công ty', 1, '2025-05-20 03:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29');

-- --------------------------------------------------------

--
-- Table structure for table `shifts`
--

DROP TABLE IF EXISTS `shifts`;
CREATE TABLE IF NOT EXISTS `shifts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `break_duration` int DEFAULT '60' COMMENT 'Thời gian nghỉ giữa ca (phút)',
  `grace_period` int DEFAULT '15' COMMENT 'Phút gia hạn',
  `days_of_week` json DEFAULT NULL COMMENT 'Ví dụ: [1,2,3,4,5] cho Thứ 2 đến Thứ 6',
  `is_flexible` tinyint(1) DEFAULT '0' COMMENT '0: cố định, 1: linh hoạt',
  `min_hours` decimal(4,2) DEFAULT '8.00' COMMENT 'Số giờ làm tối thiểu',
  `is_overnight` tinyint(1) DEFAULT '0' COMMENT '1 nếu ca qua đêm',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `shifts`
--

INSERT INTO `shifts` (`id`, `name`, `start_time`, `end_time`, `break_duration`, `grace_period`, `days_of_week`, `is_flexible`, `min_hours`, `is_overnight`, `created_at`, `updated_at`) VALUES
(1, 'Ca Sáng', '08:00:00', '18:00:00', 60, 15, '[1, 2, 3, 4, 5]', 0, 8.00, 0, '2025-11-01 17:15:24', '2025-11-01 18:26:15'),
(2, 'Ca Chiều', '13:00:00', '22:00:00', 60, 15, '[1, 2, 3, 4, 5]', 0, 8.00, 0, '2025-11-01 17:15:24', '2025-11-01 17:15:24'),
(3, 'Ca Cuối Tuần', '09:00:00', '18:00:00', 60, 15, '[6, 0]', 1, 7.00, 0, '2025-11-01 17:15:24', '2025-11-01 17:15:24');

-- --------------------------------------------------------

--
-- Table structure for table `shift_assignments`
--

DROP TABLE IF EXISTS `shift_assignments`;
CREATE TABLE IF NOT EXISTS `shift_assignments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `shift_id` int NOT NULL,
  `assigned_date` date NOT NULL,
  `notes` text COLLATE utf8mb4_general_ci,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_date` (`user_id`,`assigned_date`),
  KEY `idx_shift_assignments_user` (`user_id`),
  KEY `idx_shift_assignments_shift` (`shift_id`),
  KEY `idx_shift_assignments_date` (`assigned_date`),
  KEY `fk_shift_creator` (`created_by`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `shift_assignments`
--

INSERT INTO `shift_assignments` (`id`, `user_id`, `shift_id`, `assigned_date`, `notes`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 2, 1, '2025-11-04', 'Ca sáng thứ 2', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(2, 2, 1, '2025-11-05', 'Ca sáng thứ 3', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(3, 2, 1, '2025-11-06', 'Ca sáng thứ 4', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(4, 2, 1, '2025-11-07', 'Ca sáng thứ 5', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(5, 2, 1, '2025-11-08', 'Ca sáng thứ 6', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(6, 3, 1, '2025-11-04', 'Ca sáng thứ 2', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(7, 3, 1, '2025-11-05', 'Ca sáng thứ 3', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(8, 3, 1, '2025-11-06', 'Ca sáng thứ 4', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(9, 3, 1, '2025-11-07', 'Ca sáng thứ 5', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(10, 3, 1, '2025-11-08', 'Ca sáng thứ 6', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(11, 12, 2, '2025-11-04', 'Ca chiều thứ 2', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(12, 12, 2, '2025-11-05', 'Ca chiều thứ 3', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(13, 12, 2, '2025-11-06', 'Ca chiều thứ 4', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(14, 12, 2, '2025-11-07', 'Ca chiều thứ 5', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(15, 12, 2, '2025-11-08', 'Ca chiều thứ 6', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(16, 14, 4, '2025-11-04', 'Ca đêm thứ 2', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(17, 14, 4, '2025-11-05', 'Ca đêm thứ 3', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(18, 14, 4, '2025-11-06', 'Ca đêm thứ 4', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(19, 15, 3, '2025-11-09', 'Ca cuối tuần thứ 7', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(20, 15, 3, '2025-11-10', 'Ca cuối tuần CN', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29');

-- --------------------------------------------------------

--
-- Table structure for table `social_insurance_records`
--

DROP TABLE IF EXISTS `social_insurance_records`;
CREATE TABLE IF NOT EXISTS `social_insurance_records` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `insurance_number` varchar(100) NOT NULL,
  `contribution_rate` decimal(5,2) NOT NULL DEFAULT '0.00',
  `salary_base` decimal(12,2) NOT NULL DEFAULT '0.00',
  `status` enum('draft','active','adjusting','closed') NOT NULL DEFAULT 'draft',
  `effective_date` date NOT NULL,
  `expiry_date` date DEFAULT NULL,
  `submitted_at` datetime DEFAULT NULL,
  `notes` text,
  `created_by` int DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_insurance_number` (`insurance_number`),
  KEY `idx_insurance_user` (`user_id`)
) ENGINE=MyISAM AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `social_insurance_records`
--

INSERT INTO `social_insurance_records` (`id`, `user_id`, `insurance_number`, `contribution_rate`, `salary_base`, `status`, `effective_date`, `expiry_date`, `submitted_at`, `notes`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 1, 'BHXH-79012345678', 10.50, 50000000.00, 'closed', '2020-01-15', '2025-11-29', '2025-11-29 12:25:09', 'Đóng BHXH mức cao nhất', 2, '2025-11-25 16:12:53', '2025-11-29 21:52:29'),
(2, 2, 'BHXH-79087654321', 10.50, 40000000.00, 'closed', '2024-03-01', '2025-11-30', '2024-03-05 14:30:00', 'Điều chỉnh mức đóng sau gia hạn hợp đồng', 2, '2025-11-25 16:12:53', '2025-11-29 21:52:30'),
(3, 3, 'BHXH-79034567890', 10.50, 28000000.00, 'closed', '2022-08-01', '2025-11-30', '2022-08-05 09:15:00', 'Bắt đầu đóng BHXH sau khi qua thử việc', 2, '2025-11-25 16:12:53', '2025-11-29 21:52:32'),
(4, 4, 'BHXH-79045678901', 10.50, 18000000.00, 'closed', '2023-01-10', '2025-11-30', '2023-01-15 11:20:00', 'BHXH mức cơ bản', 2, '2025-11-25 16:12:53', '2025-11-29 21:52:33'),
(5, 5, 'BHXH-79056789012', 10.50, 17000000.00, 'adjusting', '2023-07-15', NULL, '2023-07-20 16:45:00', 'Đang điều chỉnh mức lương đóng BHXH năm 2024', 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(6, 10, 'BHXH-79067890123', 10.50, 22000000.00, 'active', '2023-03-15', NULL, '2023-03-20 10:30:00', 'Nhân viên HR', 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(7, 11, 'BHXH-79078901234', 10.50, 25000000.00, 'active', '2022-11-01', NULL, '2022-11-05 13:00:00', 'Kế toán trưởng', 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(8, 7, 'BHXH-79089012345', 10.50, 30000000.00, 'closed', '2024-04-01', '2024-12-31', '2024-04-05 15:00:00', 'BHXH cho tư vấn - sẽ đóng đến hết hợp đồng', 2, '2025-11-25 16:12:53', '2025-11-25 16:12:53'),
(9, 3, '23523523', 32.50, 23423424.00, 'closed', '2025-11-01', '2026-01-17', '2025-11-29 21:49:52', '', 1, '2025-11-29 21:49:41', '2025-11-29 21:52:28');

-- --------------------------------------------------------

--
-- Table structure for table `tickets`
--

DROP TABLE IF EXISTS `tickets`;
CREATE TABLE IF NOT EXISTS `tickets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ticket_number` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `category_id` int NOT NULL,
  `priority` enum('low','normal','high','urgent') COLLATE utf8mb4_unicode_ci DEFAULT 'normal',
  `status` enum('new','assigned','in_progress','resolved','closed','reopened') COLLATE utf8mb4_unicode_ci DEFAULT 'new',
  `type` enum('incident','request','problem','change') COLLATE utf8mb4_unicode_ci DEFAULT 'incident',
  `requester_id` int NOT NULL,
  `assigned_to` int DEFAULT NULL,
  `assigned_team_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `assigned_at` timestamp NULL DEFAULT NULL,
  `started_at` timestamp NULL DEFAULT NULL,
  `resolved_at` timestamp NULL DEFAULT NULL,
  `closed_at` timestamp NULL DEFAULT NULL,
  `due_date` timestamp NULL DEFAULT NULL,
  `sla_deadline` timestamp NULL DEFAULT NULL,
  `is_overdue` tinyint(1) DEFAULT '0',
  `resolution_notes` text COLLATE utf8mb4_unicode_ci,
  `requester_feedback` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ticket_number` (`ticket_number`),
  KEY `category_id` (`category_id`),
  KEY `assigned_team_id` (`assigned_team_id`),
  KEY `idx_ticket_number` (`ticket_number`),
  KEY `idx_status` (`status`),
  KEY `idx_priority` (`priority`),
  KEY `idx_requester` (`requester_id`),
  KEY `idx_assigned` (`assigned_to`),
  KEY `idx_sla` (`sla_deadline`,`is_overdue`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tickets`
--

INSERT INTO `tickets` (`id`, `ticket_number`, `title`, `description`, `category_id`, `priority`, `status`, `type`, `requester_id`, `assigned_to`, `assigned_team_id`, `created_at`, `updated_at`, `assigned_at`, `started_at`, `resolved_at`, `closed_at`, `due_date`, `sla_deadline`, `is_overdue`, `resolution_notes`, `requester_feedback`) VALUES
(1, 'IT-20251130-001', 'Không thể kết nối mạng Wi-Fi', 'Không kết nối được Wi-Fi.', 5, 'high', 'assigned', 'incident', 12, 5, NULL, '2025-11-29 22:39:34', '2025-11-30 00:23:35', '2025-11-30 00:23:35', NULL, NULL, NULL, NULL, '2025-11-30 10:39:34', 0, NULL, NULL),
(2, 'IT-20251130-002', 'Yêu cầu cài đặt Microsoft Office', 'Cần cài Office 2021', 2, 'normal', 'assigned', 'incident', 13, 1, NULL, '2025-11-29 22:39:34', '2025-11-29 22:39:34', NULL, NULL, NULL, NULL, NULL, '2025-12-01 22:39:34', 0, NULL, NULL),
(3, 'IT-20251130-003', 'Quên mật khẩu email', 'Reset mật khẩu email.', 8, 'urgent', 'in_progress', 'incident', 14, 1, NULL, '2025-11-29 22:39:34', '2025-11-29 22:39:34', NULL, NULL, NULL, NULL, NULL, '2025-11-30 06:39:34', 0, NULL, NULL),
(4, 'IT-20251129-001', 'vsdvsvd', 'sdvdsv', 7, 'normal', 'new', 'incident', 1, NULL, NULL, '2025-11-29 23:49:50', '2025-11-29 23:49:50', NULL, NULL, NULL, NULL, NULL, '2025-11-30 23:49:50', 0, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `ticket_activities`
--

DROP TABLE IF EXISTS `ticket_activities`;
CREATE TABLE IF NOT EXISTS `ticket_activities` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ticket_id` int NOT NULL,
  `user_id` int NOT NULL,
  `action_type` enum('created','assigned','status_changed','priority_changed','commented','resolved','closed','reopened','file_attached') COLLATE utf8mb4_unicode_ci NOT NULL,
  `old_value` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `new_value` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `idx_ticket` (`ticket_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ticket_activities`
--

INSERT INTO `ticket_activities` (`id`, `ticket_id`, `user_id`, `action_type`, `old_value`, `new_value`, `notes`, `created_at`) VALUES
(1, 4, 1, 'created', NULL, NULL, 'Ticket được tạo', '2025-11-29 23:49:50'),
(2, 2, 1, 'commented', NULL, NULL, 'dfndnf', '2025-11-30 00:15:26'),
(3, 1, 1, 'assigned', NULL, '5', 'Ticket được phân công', '2025-11-30 00:23:35');

-- --------------------------------------------------------

--
-- Table structure for table `ticket_attachments`
--

DROP TABLE IF EXISTS `ticket_attachments`;
CREATE TABLE IF NOT EXISTS `ticket_attachments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ticket_id` int NOT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` int DEFAULT NULL,
  `mime_type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `uploaded_by` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ticket_id` (`ticket_id`),
  KEY `uploaded_by` (`uploaded_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `ticket_categories`
--

DROP TABLE IF EXISTS `ticket_categories`;
CREATE TABLE IF NOT EXISTS `ticket_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `parent_id` int DEFAULT NULL,
  `sla_hours` int DEFAULT '24',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_parent` (`parent_id`),
  KEY `idx_active` (`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ticket_categories`
--

INSERT INTO `ticket_categories` (`id`, `name`, `description`, `parent_id`, `sla_hours`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Yêu cầu hỗ trợ Request IT Support', 'Yêu cầu hỗ trợ kỹ thuật chung', NULL, 24, 1, '2025-11-29 22:38:19', '2025-11-29 22:38:19'),
(2, 'Yêu cầu cài đặt Request IT Normal', 'Yêu cầu cài đặt phần mềm, thiết bị', NULL, 48, 1, '2025-11-29 22:38:19', '2025-11-29 22:38:19'),
(3, 'Yêu cầu cài đặt Request IT Urgent', 'Yêu cầu cài đặt khẩn cấp', NULL, 4, 1, '2025-11-29 22:38:19', '2025-11-29 22:38:19'),
(4, 'Cảnh báo Warning', 'Cảnh báo sự cố hệ thống', NULL, 8, 1, '2025-11-29 22:38:19', '2025-11-29 22:38:19'),
(5, 'Sự cố mạng Network Issue', 'Sự cố về mạng, kết nối', NULL, 12, 1, '2025-11-29 22:38:19', '2025-11-29 22:38:19'),
(6, 'Sự cố phần cứng Hardware Issue', 'Sự cố máy tính, thiết bị', NULL, 16, 1, '2025-11-29 22:38:19', '2025-11-29 22:38:19'),
(7, 'Sự cố phần mềm Software Issue', 'Lỗi phần mềm, ứng dụng', NULL, 24, 1, '2025-11-29 22:38:19', '2025-11-29 22:38:19'),
(8, 'Yêu cầu tài khoản Account Request', 'Tạo, reset tài khoản', NULL, 8, 1, '2025-11-29 22:38:19', '2025-11-29 22:38:19'),
(9, 'dsvsdvb', 'sbsdb', NULL, 34, 1, '2025-11-29 23:45:52', '2025-11-29 23:45:52');

-- --------------------------------------------------------

--
-- Table structure for table `ticket_logs`
--

DROP TABLE IF EXISTS `ticket_logs`;
CREATE TABLE IF NOT EXISTS `ticket_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ticket_id` int NOT NULL,
  `user_id` int NOT NULL,
  `action` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `attachment` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci,
  `timestamp` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ticket_id` (`ticket_id`),
  KEY `user_id` (`user_id`),
  KEY `timestamp` (`timestamp`),
  KEY `idx_ticket_logs_ticket` (`ticket_id`),
  KEY `idx_ticket_logs_user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `ticket_logs`
--

INSERT INTO `ticket_logs` (`id`, `ticket_id`, `user_id`, `action`, `message`, `attachment`, `timestamp`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'CREATE', 'Ticket created', NULL, '2025-11-01 17:33:30', '2025-11-01 17:33:30', '2025-11-01 17:33:30'),
(2, 1, 1, 'STATUS_CHANGE', 'Status changed to in_progress', NULL, '2025-11-13 20:49:39', '2025-11-13 20:49:39', '2025-11-13 20:49:39'),
(3, 1, 1, 'STATUS_CHANGE', 'Status changed to completed', NULL, '2025-11-13 20:49:42', '2025-11-13 20:49:42', '2025-11-13 20:49:42'),
(4, 2, 12, 'CREATE', 'Ticket created', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(5, 2, 3, 'STATUS_CHANGE', 'Status changed to in_progress', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(6, 2, 3, 'COMMENT', 'Đang kiểm tra lỗi, có thể do update database', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(7, 3, 2, 'CREATE', 'Ticket created', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(8, 3, 1, 'ASSIGN', 'Assigned to user 3', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(9, 4, 14, 'CREATE', 'Ticket created', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(10, 4, 10, 'ASSIGN', 'Assigned to user 10', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(11, 5, 15, 'CREATE', 'Ticket created', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(12, 5, 10, 'STATUS_CHANGE', 'Status changed to pending', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(13, 5, 10, 'COMMENT', 'Đang chờ phê duyệt từ quản lý', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(14, 6, 13, 'CREATE', 'Ticket created', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(15, 6, 10, 'STATUS_CHANGE', 'Status changed to in_progress', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(16, 6, 10, 'STATUS_CHANGE', 'Status changed to completed', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(17, 6, 10, 'COMMENT', 'Đã cập nhật dữ liệu chấm công', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(18, 7, 3, 'CREATE', 'Ticket created', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(19, 7, 2, 'STATUS_CHANGE', 'Status changed to in_progress', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(20, 7, 2, 'COMMENT', 'Đang kiểm tra với phòng kế toán', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29', '2025-11-22 16:31:29');

-- --------------------------------------------------------

--
-- Table structure for table `ticket_notifications`
--

DROP TABLE IF EXISTS `ticket_notifications`;
CREATE TABLE IF NOT EXISTS `ticket_notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ticket_id` int NOT NULL,
  `user_id` int NOT NULL,
  `type` enum('new_ticket','assigned','status_updated','resolved','sla_warning','overdue','comment_added') COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `sent_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ticket_id` (`ticket_id`),
  KEY `user_id` (`user_id`,`is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `training_enrollments`
--

DROP TABLE IF EXISTS `training_enrollments`;
CREATE TABLE IF NOT EXISTS `training_enrollments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `training_id` int NOT NULL,
  `user_id` int NOT NULL,
  `enrollment_status` enum('registered','confirmed','completed','cancelled') COLLATE utf8mb4_general_ci DEFAULT 'registered',
  `attendance_status` enum('present','absent','partial') COLLATE utf8mb4_general_ci DEFAULT NULL,
  `completion_rate` decimal(5,2) DEFAULT '0.00',
  `assessment_score` decimal(5,2) DEFAULT NULL,
  `certificate_url` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `feedback` text COLLATE utf8mb4_general_ci,
  `evaluation_score` decimal(5,2) DEFAULT NULL COMMENT 'Điểm đánh giá sau đào tạo (0-5)',
  `evaluated_by` int DEFAULT NULL COMMENT 'ID người đánh giá',
  `evaluated_at` datetime DEFAULT NULL COMMENT 'Thời gian đánh giá',
  `completion_certificate_url` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL COMMENT 'URL chứng chỉ hoàn thành',
  `enrolled_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_enrollment` (`training_id`,`user_id`),
  KEY `idx_enrollments_training` (`training_id`),
  KEY `idx_enrollments_user` (`user_id`),
  KEY `fk_training_enrollment_evaluator` (`evaluated_by`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `training_enrollments`
--

INSERT INTO `training_enrollments` (`id`, `training_id`, `user_id`, `enrollment_status`, `attendance_status`, `completion_rate`, `assessment_score`, `certificate_url`, `feedback`, `evaluation_score`, `evaluated_by`, `evaluated_at`, `completion_certificate_url`, `enrolled_at`, `completed_at`, `created_at`, `updated_at`) VALUES
(1, 1, 12, 'confirmed', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-15 01:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(2, 1, 13, 'confirmed', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-15 02:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(3, 1, 14, 'registered', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-16 03:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(4, 2, 2, 'confirmed', 'present', 50.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-10 01:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(5, 2, 15, 'confirmed', 'present', 50.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-11 02:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(6, 2, 16, 'confirmed', 'partial', 30.00, NULL, NULL, 'Có việc đột xuất ngày 2', NULL, NULL, NULL, NULL, '2025-11-12 03:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(7, 3, 3, 'confirmed', 'present', 75.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-28 01:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(8, 3, 13, 'confirmed', 'present', 80.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-10-29 02:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(9, 4, 2, 'completed', 'present', 100.00, 85.00, 'https://example.com/cert_excel_002.pdf', 'Khóa học rất hữu ích', NULL, NULL, NULL, NULL, '2025-10-01 01:00:00', '2025-10-20 10:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(10, 4, 10, 'completed', 'present', 100.00, 92.00, 'https://example.com/cert_excel_010.pdf', 'Giảng viên nhiệt tình', NULL, NULL, NULL, NULL, '2025-10-02 02:00:00', '2025-10-20 10:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(11, 5, 10, 'completed', 'present', 100.00, 95.00, 'https://example.com/cert_law_010.pdf', 'Cập nhật kiến thức tốt', NULL, NULL, NULL, NULL, '2025-09-01 01:00:00', '2025-09-11 10:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(12, 5, 1, 'completed', 'present', 100.00, 88.00, 'https://example.com/cert_law_001.pdf', 'Cần thiết cho công việc', NULL, NULL, NULL, NULL, '2025-09-02 02:00:00', '2025-09-11 10:00:00', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(13, 6, 3, 'confirmed', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-20 01:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(14, 6, 12, 'confirmed', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-21 02:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(15, 6, 13, 'registered', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 03:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(16, 6, 14, 'registered', NULL, 0.00, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2025-11-22 04:00:00', NULL, '2025-11-22 16:31:29', '2025-11-22 16:31:29');

-- --------------------------------------------------------

--
-- Table structure for table `training_programs`
--

DROP TABLE IF EXISTS `training_programs`;
CREATE TABLE IF NOT EXISTS `training_programs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `program_name` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `description` text COLLATE utf8mb4_general_ci,
  `training_type` enum('internal','external','online','onsite') COLLATE utf8mb4_general_ci NOT NULL,
  `provider` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `duration_hours` int DEFAULT NULL,
  `cost` decimal(12,2) DEFAULT '0.00',
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `location` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `capacity` int DEFAULT NULL,
  `status` enum('planned','ongoing','completed','cancelled') COLLATE utf8mb4_general_ci DEFAULT 'planned',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_training_dates` (`start_date`,`end_date`),
  KEY `idx_training_status` (`status`),
  KEY `fk_training_creator` (`created_by`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `training_programs`
--

INSERT INTO `training_programs` (`id`, `program_name`, `description`, `training_type`, `provider`, `duration_hours`, `cost`, `start_date`, `end_date`, `location`, `capacity`, `status`, `created_by`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 'Khóa đào tạo SQL cơ bản', 'Học SQL từ cơ bản đến nâng cao cho nhân viên IT', 'internal', 'Phòng IT', 40, 0.00, '2025-12-01', '2025-12-15', 'Phòng họp A', 20, 'planned', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29', NULL),
(2, 'Kỹ năng giao tiếp', 'Cải thiện kỹ năng giao tiếp trong công việc', 'external', 'VTC Academy', 16, 5000000.00, '2025-11-20', '2025-11-22', 'VTC Academy - HN', 30, 'ongoing', 10, '2025-11-22 16:31:29', '2025-11-22 16:31:29', NULL),
(3, 'Quản lý dự án Agile', 'Phương pháp quản lý dự án Agile/Scrum', 'online', 'Udemy', 20, 2000000.00, '2025-11-01', '2025-11-30', 'Online', 50, 'ongoing', 3, '2025-11-22 16:31:29', '2025-11-22 16:31:29', NULL),
(4, 'Excel nâng cao', 'Sử dụng Excel cho công việc kế toán', 'internal', 'Phòng Kế toán', 12, 0.00, '2025-10-15', '2025-10-20', 'Phòng họp B', 15, 'completed', 2, '2025-11-22 16:31:29', '2025-11-22 16:31:29', NULL),
(5, 'Luật lao động mới nhất', 'Cập nhật kiến thức luật lao động 2025', 'external', 'Phòng Luật XYZ', 8, 3000000.00, '2025-09-10', '2025-09-11', 'Khách sạn Daewoo', 25, 'completed', 10, '2025-11-22 16:31:29', '2025-11-22 16:31:29', NULL),
(6, 'An toàn thông tin', 'Đào tạo về an toàn bảo mật thông tin', 'onsite', 'BKAV', 16, 8000000.00, '2025-12-10', '2025-12-12', 'Hội trường công ty', 40, 'planned', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29', NULL),
(7, 'Leadership Skills', 'Phát triển kỹ năng lãnh đạo', 'external', 'Dale Carnegie', 24, 15000000.00, '2026-01-15', '2026-01-25', 'Dale Carnegie Center', 20, 'planned', 1, '2025-11-22 16:31:29', '2025-11-22 16:31:29', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
CREATE TABLE IF NOT EXISTS `transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `account_id` int NOT NULL,
  `transaction_date` date NOT NULL,
  `value_date` date NOT NULL,
  `amount` decimal(18,2) NOT NULL,
  `direction` enum('income','expense') NOT NULL,
  `balance` decimal(18,2) NOT NULL,
  `description` text NOT NULL,
  `ref_no` varchar(100) DEFAULT NULL,
  `counterparty` varchar(255) DEFAULT NULL,
  `counterpart_account` varchar(100) DEFAULT NULL,
  `source_file_id` varchar(255) DEFAULT NULL,
  `status` enum('new','classified','assigned','reconciled','locked') DEFAULT 'new',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `amount_withdrawn` decimal(18,2) DEFAULT NULL,
  `amount_deposited` decimal(18,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `account_id` (`account_id`),
  KEY `idx_value_date_status` (`value_date`,`status`),
  KEY `idx_transactions_status` (`status`),
  KEY `idx_transactions_date_status` (`value_date`,`status`)
) ENGINE=InnoDB AUTO_INCREMENT=86 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `transactions`
--

INSERT INTO `transactions` (`id`, `account_id`, `transaction_date`, `value_date`, `amount`, `direction`, `balance`, `description`, `ref_no`, `counterparty`, `counterpart_account`, `source_file_id`, `status`, `created_at`, `updated_at`, `amount_withdrawn`, `amount_deposited`) VALUES
(1, 1, '2025-02-01', '2025-02-01', 990000000.00, 'income', 1000000000.00, 'Thanh toán hợp đồng CON001', 'REF001', 'Công ty TNHH Alpha', NULL, 'FILE001', 'new', '2025-09-01 12:00:00', '2025-09-24 04:13:52', NULL, 990000000.00),
(2, 2, '2025-03-01', '2025-03-01', -200000000.00, 'expense', 800000000.00, 'Chi phí marketing', 'REF002', 'Beta Corporation', NULL, 'FILE002', 'assigned', '2025-09-02 06:00:00', '2025-09-24 04:13:52', -200000000.00, NULL),
(3, 3, '2025-04-01', '2025-04-01', 1944000000.00, 'income', 2744000000.00, 'Thanh toán hợp đồng CON003', 'REF003', 'EU Fund Org', NULL, 'FILE003', 'assigned', '2025-09-03 07:00:00', '2025-09-24 04:13:52', NULL, 1944000000.00),
(4, 5, '2025-01-05', '2025-01-05', 500000000.00, 'income', 500000000.00, 'Thanh toán hợp đồng CON100', 'REF100', 'Công ty TNHH A', NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', NULL, 500000000.00),
(5, 5, '2025-01-10', '2025-01-10', -20000000.00, 'expense', 480000000.00, 'Mua văn phòng phẩm', 'REF101', 'Stationery Ltd', NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', -20000000.00, NULL),
(6, 6, '2025-01-15', '2025-01-15', 300000000.00, 'income', 300000000.00, 'Doanh thu dịch vụ phần mềm', 'REF102', 'Công ty B', NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', NULL, 300000000.00),
(7, 7, '2025-01-20', '2025-01-20', -150000000.00, 'expense', 150000000.00, 'Lương nhân viên tháng 1', 'REF103', NULL, NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', -150000000.00, NULL),
(8, 5, '2025-02-01', '2025-02-01', 990000000.00, 'income', 1140000000.00, 'Thanh toán hợp đồng CON001', 'REF001', 'Công ty TNHH Alpha', NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', NULL, 990000000.00),
(10, 7, '2025-02-12', '2025-02-12', 1200000000.00, 'income', 1350000000.00, 'Hỗ trợ từ EU Fund', 'REF105', 'EU Fund Org', NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', NULL, 1200000000.00),
(11, 5, '2025-02-18', '2025-02-18', -30000000.00, 'expense', 1110000000.00, 'Chi phí tiếp khách', 'REF106', NULL, NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', -30000000.00, NULL),
(12, 6, '2025-03-01', '2025-03-01', -200000000.00, 'expense', 20000000.00, 'Chi phí marketing', 'REF002', 'Beta Corporation', NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', -200000000.00, NULL),
(13, 7, '2025-03-05', '2025-03-05', 500000000.00, 'income', 1850000000.00, 'Thanh toán hợp đồng CON200', 'REF200', 'Công ty Delta', NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', NULL, 500000000.00),
(14, 5, '2025-03-12', '2025-03-12', -100000000.00, 'expense', 1010000000.00, 'Mua thiết bị văn phòng', 'REF107', 'OfficeMart', NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', -100000000.00, NULL),
(15, 6, '2025-03-20', '2025-03-20', 250000000.00, 'income', 270000000.00, 'Doanh thu dịch vụ bảo trì', 'REF108', 'Công ty Gamma', NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', NULL, 250000000.00),
(16, 7, '2025-04-01', '2025-04-01', 1944000000.00, 'income', 3794000000.00, 'Thanh toán hợp đồng CON003', 'REF003', 'EU Fund Org', NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', NULL, 1944000000.00),
(17, 5, '2025-04-10', '2025-04-10', -60000000.00, 'expense', 950000000.00, 'Chi phí vận hành', 'REF109', NULL, NULL, '1758350844517-sample_transactions_20.xlsx', 'new', '2025-09-20 06:47:24', '2025-09-24 04:13:52', -60000000.00, NULL),
(18, 6, '2025-04-15', '2025-04-15', -40000000.00, 'expense', 230000000.00, 'Chi phí đi lại', 'REF110', NULL, NULL, '1758350844517-sample_transactions_20.xlsx', 'assigned', '2025-09-20 06:47:24', '2025-10-10 13:14:07', -40000000.00, NULL),
(19, 7, '2025-05-01', '2025-05-01', -50000000.00, 'expense', 3744000000.00, 'Chi phí văn phòng', 'REF004', NULL, NULL, '1758350844517-sample_transactions_20.xlsx', 'assigned', '2025-09-20 06:47:24', '2025-09-24 04:13:52', -50000000.00, NULL),
(20, 5, '2025-05-07', '2025-05-07', 450000000.00, 'income', 1400000000.00, 'Thanh toán dịch vụ tư vấn', 'REF111', 'Công ty Epsilon', NULL, '1758350844517-sample_transactions_20.xlsx', 'assigned', '2025-09-20 06:47:24', '2025-09-24 04:13:52', NULL, 450000000.00),
(21, 6, '2025-05-15', '2025-05-15', 200000000.00, 'income', 430000000.00, 'Doanh thu đào tạo', 'REF112', 'Công ty Zeta', NULL, '1758350844517-sample_transactions_20.xlsx', 'assigned', '2025-09-20 06:47:24', '2025-09-24 04:13:52', NULL, 200000000.00),
(22, 7, '2025-06-01', '2025-06-01', 300000000.00, 'income', 4044000000.00, 'Doanh thu dịch vụ', 'REF005', 'Công ty TNHH Alpha', NULL, '1758350844517-sample_transactions_20.xlsx', 'assigned', '2025-09-20 06:47:24', '2025-09-24 04:13:52', NULL, 300000000.00),
(23, 5, '2025-06-10', '2025-06-10', -120000000.00, 'expense', 1280000000.00, 'Chi phí R&D', 'REF113', 'Research Lab', NULL, '1758350844517-sample_transactions_20.xlsx', 'assigned', '2025-09-20 06:47:24', '2025-09-24 04:13:52', -120000000.00, NULL),
(24, 8, '2025-03-03', '2025-03-03', 23353454.00, 'income', 24235554.00, 'CHI PHI SUPPORT MSP, ECOTECH, TVWINDPOWER-030325-16:02:26 664816', '2798', NULL, NULL, '1758688993613-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 04:43:13', '2025-09-24 04:43:13', NULL, 23353454.00),
(25, 8, '2025-03-05', '2025-03-05', 24235.00, 'income', 32325.00, 'CTY TNHH VINAFILTER TECHNOLOGY-GD 025039-2025-03-05T15:06:27-970405-/CTR/CTY TNHH VINAFILTER TECHNOLOGY TT HD 8 22.02.2025/MAC/.              .', '2800', NULL, NULL, '1758688993613-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 04:43:13', '2025-09-24 04:43:13', NULL, 24235.00),
(26, 8, '2025-03-05', '2025-03-05', 25325.00, 'income', 235325.00, 'CTY HTN THANH TOAN HD SO 00000015, THAY THE LINH KIEN LAPTOP', '2803', NULL, NULL, '1758688993613-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 04:43:13', '2025-09-24 04:43:13', NULL, 25325.00),
(27, 8, '2025-03-12', '2025-03-12', 235235.00, 'income', 0.00, 'BQT CHUYEN COC 30 PHAN TRAM DON HANG SO HOP DONG 22012025BQTHTN CONG TY TNHH GIAI PHAP CONG NGHE HTN GD 218171-031225 11:12:06', '2808', 'MBBANK IBFT', NULL, '1758688993613-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 04:43:13', '2025-09-24 04:43:13', NULL, 235235.00),
(28, 8, '2025-03-24', '2025-03-24', 235235.00, 'income', 0.00, 'BHXH+ 103 +00 + TW8757M+ 07905 + DONG BHXH THANG 03-2025', '2813', NULL, NULL, '1758688993613-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 04:43:13', '2025-09-24 04:43:13', NULL, 235235.00),
(30, 8, '2025-09-24', '2025-09-24', 0.00, 'income', 0.00, 'Nội dung giao dịch', 'Số GD', 'Tên TK đối ứng', 'TK đối ứng', '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'assigned', '2025-09-24 06:24:54', '2025-11-07 05:40:00', NULL, NULL),
(31, 8, '2025-01-27', '2025-02-03', 2432.00, 'expense', 24234.00, 'HTN THANH TOAN CHI PHI VINAFILTER-270125-11:48:43 093933', '2787', NULL, NULL, '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 2432.00, NULL),
(32, 8, '2025-02-06', '2025-02-06', 24234.00, 'expense', 234234.00, 'THANH TOAN CHI PHI SUPPORT MSP , TWP, ECOTECH THANG 1-060225-12:22:45 978027', '2788', NULL, NULL, '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 24234.00, NULL),
(33, 8, '2025-02-06', '2025-02-06', 234234.00, 'expense', 324235235.00, 'CTY HTN THANH TOAN DOT 2, 20%, HO DONG SO 220125-MCSR.HTN, MAY CHU DELL R650XS', '2789', NULL, NULL, '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 234234.00, NULL),
(34, 8, '2025-02-08', '2025-02-08', 23345.00, 'expense', 35345.00, 'THU PHI DICH VU SMS BANKING SO DIEN THOAI 0939610222 KY 01/2025', '2790', NULL, NULL, '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 23345.00, NULL),
(35, 8, '2025-02-10', '2025-02-10', 34535.00, 'expense', 35345.00, 'THANH TOAN PHI DICH VU WEBSITE HTN-100225-08:34:45 630856', '2791', NULL, NULL, '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 34535.00, NULL),
(36, 8, '2025-02-11', '2025-02-11', 353.00, 'expense', 353.00, 'CONG TY TNHH MSP THANH TOAN TIEN MUA HANG THEO HD 05 06', '2792', NULL, NULL, '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 353.00, NULL),
(37, 8, '2025-02-25', '2025-02-25', 35345.00, 'expense', 34534.00, 'NGUYEN TRAN TRUNG NGHIA CHUYEN NHAP QUY TIEN MAT FT25056355703568 GD 173008-022525 08:49:58', '2793', 'VND-TGTT-NGUYEN TRAN TRUNG NGHIA', '19033983499011', '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 35345.00, NULL),
(38, 8, '2025-02-25', '2025-02-25', 34534.00, 'expense', 35345.00, 'CTY HTN THANH TOAN 70, HOP DONG SO DH100001924, THIET BI NAS RS1221+ 031783', '2794', NULL, NULL, '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 34534.00, NULL),
(39, 8, '2025-02-25', '2025-02-25', 34534.00, 'expense', 3535.00, 'CTY HTN THANH TOAN DOT 3 70%, HOP DONG SO 220125-MCSR/HTN, DEL R650', '2795', NULL, NULL, '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 34534.00, NULL),
(40, 8, '2025-02-25', '2025-02-25', 3534.00, 'expense', 3534535.00, '##LAI NHAP VON#', '2796', NULL, NULL, '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 3534.00, NULL),
(41, 8, '2025-02-28', '2025-02-28', 3453453.00, 'expense', 35353535.00, 'BQT THANH TOAN HOA DON SO 01 CONG TY TNHH GIAI PHAP CONG NGHE HTN GD 428360-022825 09:20:46', '2797', 'MBBANK IBFT', '1298936868', '1758695094745-HTN Profit H1 2025 draft - Copy.xlsx', 'new', '2025-09-24 06:24:54', '2025-09-24 06:24:54', 3453453.00, NULL),
(42, 9, '2818-01-01', '2025-04-01', 6107945100.00, 'income', 0.00, '4,000,000.00', '353drg', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 14:28:00', '2025-10-21 17:10:27', NULL, 6107945100.00),
(43, 9, '2819-01-01', '2025-04-02', 5935145100.00, 'income', 0.00, '1,728,000.00', '3r4tgt', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 14:28:00', '2025-10-21 17:11:59', NULL, 5935145100.00),
(44, 9, '2820-01-01', '2025-04-02', 5762345100.00, 'income', 0.00, '1,728,000.00', '334t3g', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 14:28:00', '2025-10-21 17:12:13', NULL, 5762345100.00),
(45, 9, '2821-01-01', '2025-04-04', 291600000.00, 'expense', 0.00, '', '2r2wef', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 14:28:00', '2025-10-21 17:12:24', 291600000.00, NULL),
(46, 9, '2822-01-01', '2025-04-10', 5918555100.00, 'income', 0.00, '1,353,900.00', 'GH MB2073629', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 14:28:01', '2025-10-21 14:28:01', NULL, 5918555100.00),
(47, 9, '2823-01-01', '2025-04-10', 5829666200.00, 'income', 0.00, '888,889.00', 'ư2tgwe', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 14:28:01', '2025-10-21 17:12:39', NULL, 5829666200.00),
(48, 9, '2824-01-01', '2025-04-10', 4609082900.00, 'income', 0.00, '12,205,833.00', 'ưq3r2323', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 14:28:01', '2025-11-22 17:00:53', NULL, 4609082900.00),
(49, 9, '2825-01-01', '2025-04-10', 3896966600.00, 'income', 0.00, '7,121,163.00', 'ưt23t2', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'assigned', '2025-10-21 14:28:01', '2025-10-21 17:12:57', NULL, 3896966600.00),
(50, 9, '2826-01-01', '2025-04-12', 3895466600.00, 'income', 0.00, '15,000.00', '141rgw', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 14:28:01', '2025-10-21 17:13:09', NULL, 3895466600.00),
(51, 9, '2827-01-01', '2025-04-14', 2983466600.00, 'income', 0.00, '9,120,000.00', '1r13f', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 14:28:01', '2025-10-21 17:13:18', NULL, 2983466600.00),
(52, 9, '2828-01-01', '2025-04-16', 770000000.00, 'expense', 0.00, '', '1r33g', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'assigned', '2025-10-21 14:28:01', '2025-10-21 17:13:28', 770000000.00, NULL),
(53, 9, '2829-01-01', '2025-04-22', 2958466600.00, 'income', 0.00, '7,950,000.00', '2323g', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 14:28:01', '2025-10-21 17:13:42', NULL, 2958466600.00),
(54, 9, '2830-01-01', '2025-04-24', 2840170600.00, 'income', 0.00, '1,182,960.00', '32gvv', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'assigned', '2025-10-21 14:28:01', '2025-10-21 17:13:51', NULL, 2840170600.00),
(55, 9, '2831-01-01', '2025-04-24', 2540170600.00, 'income', 0.00, '3,000,000.00', '2regw', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'assigned', '2025-10-21 14:28:01', '2025-10-21 17:14:01', NULL, 2540170600.00),
(56, 9, '2832-01-01', '2025-04-25', 41400.00, 'expense', 0.00, '', '23ewwe', NULL, NULL, '1761056880943-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'assigned', '2025-10-21 14:28:01', '2025-10-21 17:14:10', 41400.00, NULL),
(57, 9, '2821-01-01', '2025-04-04', 291600000.00, 'expense', 0.00, '', '232gwef', NULL, NULL, '1761064585221-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:36:25', '2025-10-21 17:14:19', 291600000.00, NULL),
(58, 9, '2823-01-01', '2025-04-10', 5829666200.00, 'income', 0.00, '888,889.00', 'ừgwgs223', NULL, NULL, '1761064585221-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:36:25', '2025-10-21 17:14:31', NULL, 5829666200.00),
(59, 9, '2824-01-01', '2025-04-10', 4609082900.00, 'income', 0.00, '12,205,833.00', '23regweg', NULL, NULL, '1761064585221-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:36:25', '2025-10-21 17:14:40', NULL, 4609082900.00),
(60, 9, '2825-01-01', '2025-04-10', 3896966600.00, 'income', 0.00, '7,121,163.00', '23ewgwe', NULL, NULL, '1761064585221-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:36:25', '2025-10-21 17:14:50', NULL, 3896966600.00),
(61, 9, '2821-01-01', '2025-04-04', 291600000.00, 'expense', 0.00, '', 'ưgwg3q23', NULL, NULL, '1761064602875-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:36:42', '2025-10-21 17:14:58', 291600000.00, NULL),
(62, 9, '2823-01-01', '2025-04-10', 5829666200.00, 'income', 0.00, '888,889.00', '13r332f', NULL, NULL, '1761064602875-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:36:42', '2025-10-21 17:15:08', NULL, 5829666200.00),
(63, 9, '2824-01-01', '2025-04-10', 4609082900.00, 'income', 0.00, '12,205,833.00', 'qf23wev', NULL, NULL, '1761064602875-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:36:42', '2025-10-21 17:15:16', NULL, 4609082900.00),
(64, 9, '2825-01-01', '2025-04-10', 3896966600.00, 'income', 0.00, '7,121,163.00', '323qgwe', NULL, NULL, '1761064602875-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:36:42', '2025-10-21 17:15:24', NULL, 3896966600.00),
(65, 9, '2821-01-01', '2025-04-04', 291600000.00, 'expense', 0.00, '', '3t23t', NULL, NULL, '1761064892259-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:41:32', '2025-10-21 17:15:33', 291600000.00, NULL),
(66, 9, '2823-01-01', '2025-04-10', 5829666200.00, 'income', 0.00, '888,889.00', '56u56i', NULL, NULL, '1761064892259-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:41:32', '2025-10-21 17:15:44', NULL, 5829666200.00),
(67, 9, '2824-01-01', '2025-04-10', 4609082900.00, 'income', 0.00, '12,205,833.00', '3r2w', NULL, NULL, '1761064892259-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:41:32', '2025-10-21 17:11:28', NULL, 4609082900.00),
(68, 9, '2825-01-01', '2025-04-10', 3896966600.00, 'income', 0.00, '7,121,163.00', 'ự4j54', NULL, NULL, '1761064892259-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:41:32', '2025-10-21 17:15:54', NULL, 3896966600.00),
(69, 9, '2025-04-01', '2025-04-01', 4000000.00, 'expense', 61079451.00, 'TT PHI THUE SUPPORT MSP,TWP,ECO T3, DIEP-010425-17:59:46 958280', '2818', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 4000000.00, NULL),
(70, 9, '2025-04-02', '2025-04-03', 1728000.00, 'expense', 59351451.00, 'BHXH+ 103 +00 + TW8757M+ 07905 + DONG BHXH THANG 02-2025', '2819', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 1728000.00, NULL),
(71, 9, '2025-04-02', '2025-04-03', 1728000.00, 'expense', 57623451.00, 'BHXH+ 103 +00 + TW8757M+ 07905 + DONG BHXH THANG 01-2025', '2820', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 1728000.00, NULL),
(72, 9, '2025-04-04', '2025-04-04', 2916000.00, 'income', 60539451.00, 'CTY TNHH VINAFILTER TECHNOLOGY-GD 844005-2025-04-04T11:21:22-970405-/CTR/CTY TNHH VINAFILTER TECHNOLOGY TT HD 15 NGAY 26.03.2025/MAC/.              .', '2821', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', NULL, 2916000.00),
(73, 9, '2025-04-10', '2025-04-10', 1353900.00, 'expense', 59185551.00, 'GH MB2073629', '2822', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 1353900.00, NULL),
(74, 9, '2025-04-10', '2025-04-10', 888889.00, 'expense', 58296662.00, 'NTDT+KB:0120-PHONG GIAO DICH SO 6 - KHO BAC NHA NUOC KHU VUC II +NGAYNT:10042025+MST:0316739693+DBHC:764HH+TKNS:7111+CQT:1056443+LTHUE:01(C:757-TM:1001-KT:00/Q1/2025-ST:888889-GCHU:)', '2823', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 888889.00, NULL),
(75, 9, '2025-04-10', '2025-04-10', 12205833.00, 'expense', 46090829.00, 'NTDT+KB:0120-PHONG GIAO DICH SO 6 - KHO BAC NHA NUOC KHU VUC II +NGAYNT:10042025+MST:0316739693+DBHC:764HH+TKNS:7111+CQT:1056443+LTHUE:01(C:755-TM:1701-KT:00/Q1/2025-ST:12205833-GCHU:)', '2824', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 12205833.00, NULL),
(76, 9, '2025-04-10', '2025-04-10', 7121163.00, 'expense', 38969666.00, 'NTDT+KB:0120-PHONG GIAO DICH SO 6 - KHO BAC NHA NUOC KHU VUC II +NGAYNT:10042025+MST:0316739693+DBHC:764HH+TKNS:7111+CQT:1056443+LTHUE:01(C:755-TM:1052-KT:00/Q1/2025-ST:7121163-GCHU:)', '2825', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 7121163.00, NULL),
(77, 9, '2025-04-12', '2025-04-12', 15000.00, 'expense', 38954666.00, 'THU PHI DICH VU SMS BANKING SO DIEN THOAI 0939610222 KY 03/2025', '2826', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 15000.00, NULL),
(78, 9, '2025-04-14', '2025-04-14', 9120000.00, 'expense', 29834666.00, 'CTY HTN THANH TOAN HOA DON MAY CHAM CONG, VA THE CHAM CONG', '2827', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 9120000.00, NULL),
(79, 9, '2025-04-16', '2025-04-16', 7700000.00, 'income', 37534666.00, 'CONG TY TNHH MSP THANH TOAN TIEN MUA HANG THEO HD 14 16', '2828', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', NULL, 7700000.00),
(80, 9, '2025-04-22', '2025-04-23', 7950000.00, 'expense', 29584666.00, 'CTY HTN THANH TOAN DOT 1, HOP DONG SO 21042025/HDMB/GCIT HTN/CYBERPOWER', '2829', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 7950000.00, NULL),
(81, 9, '2025-04-24', '2025-04-25', 1182960.00, 'expense', 28401706.00, 'HTN CHI PHI VAN CHUYEN SON TIEN WIFI-240425-18:42:49 418301', '2830', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 1182960.00, NULL),
(82, 9, '2025-04-24', '2025-04-25', 3000000.00, 'expense', 25401706.00, 'CHI PHI CHUYEN TEN GPKD, CHI PHI KHAI BAO THUE-240425-18:50:50 433027', '2831', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', 3000000.00, NULL),
(83, 9, '2025-04-25', '2025-04-25', 414.00, 'income', 25402120.00, '##LAI NHAP VON#', '2832', NULL, NULL, '1761065373579-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-10-21 16:49:33', '2025-10-21 16:49:33', NULL, 414.00),
(84, 9, '2025-11-07', '2025-11-07', 5029374500.00, 'expense', 2540212000.00, '65,079,451.00', NULL, NULL, NULL, '1762493649638-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'assigned', '2025-11-07 05:34:09', '2025-11-23 08:00:34', 5029374500.00, NULL),
(85, 9, '2025-11-23', '2025-11-23', 5029374500.00, 'expense', 2540212000.00, '65,079,451.00', NULL, NULL, NULL, '1763881220630-26826826898_SAOKE_TK_20250401-20250430.xlsx', 'new', '2025-11-23 07:00:20', '2025-11-23 07:00:20', 5029374500.00, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `transaction_splits`
--

DROP TABLE IF EXISTS `transaction_splits`;
CREATE TABLE IF NOT EXISTS `transaction_splits` (
  `id` int NOT NULL AUTO_INCREMENT,
  `transaction_id` int NOT NULL,
  `project_id` int DEFAULT NULL,
  `category_id` int DEFAULT NULL,
  `amount` decimal(18,2) NOT NULL,
  `note` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `transaction_id` (`transaction_id`),
  KEY `category_id` (`category_id`),
  KEY `idx_transactions_project` (`project_id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `transaction_splits`
--

INSERT INTO `transaction_splits` (`id`, `transaction_id`, `project_id`, `category_id`, `amount`, `note`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 1, 1, 1, 990000000.00, 'Phân bổ doanh thu từ hợp đồng CON001', '2025-09-01 12:10:00', '2025-09-01 12:10:00', NULL),
(2, 2, 2, 2, -150000000.00, 'Updated assignment', '2025-09-02 06:10:00', '2025-09-21 03:58:53', NULL),
(3, 2, 2, 4, -50000000.00, 'Phân bổ chi phí nhân sự', '2025-09-02 06:15:00', '2025-09-02 06:15:00', NULL),
(4, 23, 2, NULL, -120000000.00, 'Updated assignment', '2025-09-20 07:06:42', '2025-11-07 05:40:00', NULL),
(5, 22, 2, NULL, 300000000.00, 'Updated assignment', '2025-09-20 07:06:42', '2025-11-07 05:52:49', NULL),
(6, 21, 2, NULL, 200000000.00, 'Updated assignment', '2025-09-20 07:06:42', '2025-11-07 05:52:49', NULL),
(7, 20, 2, 3, 450000000.00, 'Assigned', '2025-09-20 07:06:42', '2025-09-20 07:06:42', NULL),
(8, 22, 3, 3, 300000000.00, 'Assigned', '2025-09-20 07:11:34', '2025-09-20 07:11:34', NULL),
(9, 19, 3, 2, -50000000.00, 'Assigned', '2025-09-21 03:21:18', '2025-09-21 03:21:18', NULL),
(11, 23, 3, 1, -120000000.00, 'Assigned', '2025-10-10 13:11:20', '2025-10-10 13:11:20', NULL),
(12, 18, 3, 1, -40000000.00, 'Assigned', '2025-10-10 13:14:07', '2025-10-10 13:14:07', NULL),
(13, 56, 3, 3, 41400.00, 'Assigned', '2025-10-21 14:28:31', '2025-10-21 14:28:31', NULL),
(14, 55, 3, 3, 2540170600.00, 'Assigned', '2025-10-21 14:28:31', '2025-10-21 14:28:31', NULL),
(15, 54, 3, 3, 2840170600.00, 'Assigned', '2025-10-21 14:28:31', '2025-10-21 14:28:31', NULL),
(16, 18, 4, 1, -40000000.00, 'Assigned', '2025-10-21 14:42:08', '2025-10-21 14:42:08', NULL),
(17, 52, 4, 1, 770000000.00, 'Assigned', '2025-10-21 14:42:08', '2025-10-21 14:42:08', NULL),
(18, 49, 4, 3, 3896966600.00, 'Assigned', '2025-10-21 15:20:17', '2025-10-21 15:20:17', NULL),
(20, 30, 2, NULL, 0.00, 'Assigned', '2025-11-07 05:40:00', '2025-11-07 05:40:00', NULL),
(21, 30, 3, NULL, 0.00, 'Assigned', '2025-11-23 08:00:34', '2025-11-23 08:00:34', NULL),
(22, 84, 3, NULL, 5029374500.00, 'Assigned', '2025-11-23 08:00:34', '2025-11-23 08:00:34', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(200) NOT NULL,
  `gender` enum('male','female','other') DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `id_card_number` varchar(20) DEFAULT NULL,
  `nationality` varchar(50) DEFAULT 'Vietnam',
  `profile_image_url` varchar(500) DEFAULT NULL,
  `email` varchar(200) NOT NULL,
  `employee_code` varchar(50) DEFAULT NULL,
  `department_id` int DEFAULT NULL,
  `position` varchar(100) DEFAULT NULL,
  `contract_type` enum('full_time','part_time','contract','intern','probation') DEFAULT 'full_time',
  `contract_start_date` date DEFAULT NULL,
  `contract_end_date` date DEFAULT NULL,
  `annual_leave_balance` int DEFAULT '12',
  `termination_date` date DEFAULT NULL,
  `termination_reason` text,
  `hire_date` date DEFAULT NULL,
  `base_salary` decimal(12,2) DEFAULT '0.00',
  `bank_account` varchar(50) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text,
  `emergency_contact` varchar(200) DEFAULT NULL,
  `emergency_phone` varchar(20) DEFAULT NULL,
  `password` varchar(200) NOT NULL,
  `role` text,
  `status` enum('active','inactive','pending') DEFAULT 'active',
  `partner_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `employment_status` enum('probation','active','on_leave','resigned','terminated') NOT NULL DEFAULT 'active',
  `probation_end_date` date DEFAULT NULL,
  `last_working_date` date DEFAULT NULL,
  `manager_id` int DEFAULT NULL,
  `work_location` varchar(255) DEFAULT NULL,
  `work_mode` enum('onsite','remote','hybrid') DEFAULT 'onsite',
  `default_shift_id` int DEFAULT NULL,
  `national_id_number` varchar(50) DEFAULT NULL,
  `national_id_issued_date` date DEFAULT NULL,
  `national_id_issued_place` varchar(150) DEFAULT NULL,
  `personal_email` varchar(200) DEFAULT NULL,
  `tax_code` varchar(100) DEFAULT NULL,
  `marital_status` enum('single','married','other') DEFAULT 'single',
  `insurance_number` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_users_partner_id` (`partner_id`),
  KEY `fk_users_department` (`department_id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `gender`, `date_of_birth`, `id_card_number`, `nationality`, `profile_image_url`, `email`, `employee_code`, `department_id`, `position`, `contract_type`, `contract_start_date`, `contract_end_date`, `annual_leave_balance`, `termination_date`, `termination_reason`, `hire_date`, `base_salary`, `bank_account`, `phone`, `address`, `emergency_contact`, `emergency_phone`, `password`, `role`, `status`, `partner_id`, `created_at`, `updated_at`, `deleted_at`, `employment_status`, `probation_end_date`, `last_working_date`, `manager_id`, `work_location`, `work_mode`, `default_shift_id`, `national_id_number`, `national_id_issued_date`, `national_id_issued_place`, `personal_email`, `tax_code`, `marital_status`, `insurance_number`) VALUES
(1, 'Nguyen Van Admin', NULL, NULL, NULL, 'Vietnam', NULL, 'admin@example.com', 'ADM001', 1, 'System Administrator', 'full_time', NULL, NULL, 12, NULL, NULL, '2024-01-01', 20000000.00, NULL, '0901234567', 'Hà Nội', NULL, NULL, '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"admin\", \"hr\"]', 'active', NULL, '2025-09-19 05:17:31', '2025-10-26 16:35:45', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(2, 'Tran Thi Accountant', NULL, NULL, NULL, 'Vietnam', NULL, 'accountant@example.com', 'ACC001', 2, 'Senior Accountant', 'full_time', NULL, NULL, 12, NULL, NULL, '2024-02-01', 15000000.00, NULL, '0902345678', 'TP.HCM', NULL, NULL, '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"accountant\", \"hr\"]', 'active', NULL, '2025-09-19 05:17:31', '2025-10-26 16:35:45', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(3, 'Le Van PM', NULL, NULL, NULL, 'Vietnam', NULL, 'pm@example.com', 'PM001', 3, 'Project Manager', 'full_time', NULL, NULL, 12, NULL, NULL, '2024-03-01', 18000000.00, NULL, '0903456789', 'Đà Nẵng', NULL, NULL, '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"project_manager\",\"accountant\"]', 'active', 0, '2025-09-19 05:17:31', '2025-11-07 05:32:57', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(4, 'Pham Thi Viewer', NULL, NULL, NULL, 'Vietnam', NULL, 'viewer@example.com', NULL, NULL, NULL, 'full_time', NULL, NULL, 12, NULL, NULL, NULL, 0.00, NULL, NULL, NULL, NULL, NULL, '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"viewer\"]', 'active', NULL, '2025-09-19 05:17:31', '2025-10-16 17:22:50', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(5, 'Doan Van Partner', NULL, NULL, NULL, 'Vietnam', NULL, 'partner@example.com', NULL, NULL, NULL, 'full_time', NULL, NULL, 12, NULL, NULL, NULL, 0.00, NULL, NULL, NULL, NULL, NULL, '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"partner\"]', 'active', NULL, '2025-09-19 05:17:31', '2025-10-16 17:22:50', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(8, 'Phước', NULL, NULL, NULL, 'Vietnam', NULL, 'tranhuuuphuoc@gmail.com', NULL, NULL, NULL, 'full_time', NULL, NULL, 12, NULL, NULL, NULL, 0.00, NULL, NULL, NULL, NULL, NULL, '$2b$10$LHDFw1yD75flCOJXtSWTTOKUWfU4DmCYYjCDF5qNpIS7voT8uR7ti', '[\"viewer\",\"project_manager\"]', 'active', NULL, '2025-09-20 05:57:41', '2025-11-07 05:51:32', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(9, 'abc', NULL, NULL, NULL, 'Vietnam', NULL, '123@gmail.com', 'fg23', NULL, NULL, 'full_time', NULL, NULL, 12, NULL, NULL, NULL, 0.00, NULL, NULL, NULL, NULL, NULL, '123456', '[\"project_manager\",\"accountant\"]', 'active', NULL, '2025-10-16 17:24:28', '2025-11-29 14:16:59', '2025-11-29 14:16:59', 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(10, 'Nguyen Thi HR Manager', NULL, NULL, NULL, 'Vietnam', NULL, 'hr@example.com', 'HR001', 1, 'HR Manager', 'full_time', NULL, NULL, 12, NULL, NULL, '2024-01-15', 16000000.00, '1234567890', '0901234567', 'Hà Nội', 'Nguyễn Văn A', '0907654321', '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"hr\",\"project_manager\",\"accountant\"]', 'active', 0, '2025-10-26 16:35:45', '2025-11-07 05:50:23', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(11, 'Tran Van Department Manager', NULL, NULL, NULL, 'Vietnam', NULL, 'manager@example.com', 'MGR001', 2, 'Department Manager', 'full_time', NULL, NULL, 12, NULL, NULL, '2024-02-01', 14000000.00, '2345678901', '0902345678', 'TP.HCM', 'Trần Thị B', '0908765432', '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"manager\"]', 'active', NULL, '2025-10-26 16:35:45', '2025-10-26 16:35:45', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(12, 'Le Thi Software Developer', NULL, NULL, NULL, 'Vietnam', NULL, 'employee@example.com', 'EMP001', 3, 'Software Developer', 'full_time', NULL, NULL, 12, NULL, NULL, '2024-03-01', 10000000.00, '3456789012', '0903456789', 'Đà Nẵng', 'Lê Văn C', '0909876543', '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"employee\"]', 'active', NULL, '2025-10-26 16:35:45', '2025-10-26 16:35:45', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(13, 'Pham Van Senior Developer', NULL, NULL, NULL, 'Vietnam', NULL, 'senior@example.com', 'EMP002', 3, 'Senior Developer', 'full_time', NULL, NULL, 12, NULL, NULL, '2024-04-01', 12000000.00, '4567890123', '0904567890', 'Cần Thơ', 'Phạm Thị D', '0901987654', '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"employee\", \"project_manager\"]', 'active', NULL, '2025-10-26 16:35:45', '2025-10-26 16:35:45', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(14, 'Hoang Van Developer', NULL, NULL, NULL, 'Vietnam', NULL, 'dev1@example.com', 'DEV001', 3, 'Junior Developer', 'full_time', NULL, NULL, 12, NULL, NULL, '2025-01-01', 8000000.00, '5678901234', '0905678901', 'Hà Nội', 'Hoàng Thị E', '0902198765', '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"employee\"]', 'active', NULL, '2025-11-01 17:13:19', '2025-11-01 17:13:19', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(15, 'Nguyen Thi Sales', NULL, NULL, NULL, 'Vietnam', NULL, 'sales1@example.com', 'SAL001', 4, 'Sales Executive', 'full_time', NULL, NULL, 12, NULL, NULL, '2025-02-01', 9000000.00, '6789012345', '0906789012', 'TP.HCM', 'Nguyễn Văn F', '0903219876', '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"employee\"]', 'active', NULL, '2025-11-01 17:13:19', '2025-11-01 17:13:19', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(16, 'Tran Van Admin Assistant', NULL, NULL, NULL, 'Vietnam', NULL, 'assist@example.com', 'ASS001', 5, 'Admin Assistant', 'full_time', NULL, NULL, 12, NULL, NULL, '2025-03-01', 7000000.00, '7890123456', '0907890123', 'Đà Nẵng', 'Trần Thị G', '0904321987', '$2b$10$sXX26iF/BALtAtBVtyJ/QuTkUmCnA6/luz6x65vvR7oeLn4oAjJg.', '[\"employee\"]', 'active', NULL, '2025-11-01 17:13:19', '2025-11-01 17:13:19', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL),
(18, 'dbdbdbsdbs', '', NULL, NULL, 'Vietnam', NULL, 'rdbdb@gmail.com', 'jvj66', NULL, '', 'full_time', NULL, NULL, 12, NULL, NULL, NULL, 0.00, NULL, NULL, NULL, NULL, NULL, '123456', '[\"[\\\"employee\\\"]\"]', 'active', NULL, '2025-11-29 14:22:46', '2025-11-29 14:51:56', NULL, 'active', NULL, NULL, NULL, NULL, 'onsite', NULL, NULL, NULL, NULL, NULL, NULL, 'single', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `user_documents`
--

DROP TABLE IF EXISTS `user_documents`;
CREATE TABLE IF NOT EXISTS `user_documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `document_type` enum('contract','id_card','passport','degree','certificate','medical','background_check','other') COLLATE utf8mb4_general_ci NOT NULL,
  `document_name` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `file_path` varchar(500) COLLATE utf8mb4_general_ci NOT NULL,
  `file_size` int DEFAULT NULL COMMENT 'Kích thước file (bytes)',
  `mime_type` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `issue_date` date DEFAULT NULL,
  `expiry_date` date DEFAULT NULL,
  `notes` text COLLATE utf8mb4_general_ci,
  `uploaded_by` int NOT NULL,
  `is_verified` tinyint(1) DEFAULT '0',
  `verified_by` int DEFAULT NULL,
  `verified_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user_documents_user` (`user_id`),
  KEY `idx_user_documents_type` (`document_type`),
  KEY `fk_documents_uploaded_by` (`uploaded_by`),
  KEY `fk_documents_verified_by` (`verified_by`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_documents`
--

INSERT INTO `user_documents` (`id`, `user_id`, `document_type`, `document_name`, `file_path`, `file_size`, `mime_type`, `issue_date`, `expiry_date`, `notes`, `uploaded_by`, `is_verified`, `verified_by`, `verified_at`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 1, 'contract', 'Hợp đồng lao động', '/documents/user1/contract_2024.pdf', 2048000, 'application/pdf', '2024-01-01', '2026-12-31', 'Hợp đồng 3 năm', 1, 1, 10, '2024-01-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(2, 1, 'id_card', 'CCCD', '/documents/user1/cccd.pdf', 512000, 'application/pdf', '2020-01-15', '2030-01-15', 'CCCD 12 số', 1, 1, 10, '2024-01-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(3, 1, 'degree', 'Bằng đại học', '/documents/user1/degree.pdf', 1024000, 'application/pdf', '2018-06-01', NULL, 'Cử nhân CNTT', 1, 1, 10, '2024-01-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(4, 2, 'contract', 'Hợp đồng lao động', '/documents/user2/contract_2024.pdf', 2048000, 'application/pdf', '2024-02-01', '2027-01-31', 'Hợp đồng 3 năm', 1, 1, 10, '2024-02-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(5, 2, 'id_card', 'CCCD', '/documents/user2/cccd.pdf', 512000, 'application/pdf', '2019-03-20', '2029-03-20', NULL, 1, 1, 10, '2024-02-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(6, 2, 'degree', 'Bằng cử nhân Kế toán', '/documents/user2/degree.pdf', 1024000, 'application/pdf', '2019-07-01', NULL, 'Đại học Kinh tế TP.HCM', 1, 1, 10, '2024-02-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(7, 2, 'certificate', 'Chứng chỉ kế toán trưởng', '/documents/user2/cert_accounting.pdf', 768000, 'application/pdf', '2020-05-15', NULL, NULL, 1, 1, 10, '2024-02-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(8, 3, 'contract', 'Hợp đồng lao động', '/documents/user3/contract_2024.pdf', 2048000, 'application/pdf', '2024-03-01', '2027-02-28', 'Hợp đồng 3 năm', 1, 1, 10, '2024-03-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(9, 3, 'id_card', 'CCCD', '/documents/user3/cccd.pdf', 512000, 'application/pdf', '2019-05-10', '2029-05-10', NULL, 1, 1, 10, '2024-03-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(10, 3, 'certificate', 'PMP Certificate', '/documents/user3/pmp.pdf', 1024000, 'application/pdf', '2022-08-15', '2025-08-15', 'Project Management Professional', 1, 1, 10, '2024-03-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(11, 10, 'contract', 'Hợp đồng lao động', '/documents/user10/contract_2024.pdf', 2048000, 'application/pdf', '2024-01-15', '2027-01-14', NULL, 1, 1, 1, '2024-01-20 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(12, 10, 'id_card', 'CCCD', '/documents/user10/cccd.pdf', 512000, 'application/pdf', '2018-11-25', '2028-11-25', NULL, 1, 1, 1, '2024-01-20 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(13, 10, 'degree', 'Bằng thạc sĩ Quản trị nhân sự', '/documents/user10/master_degree.pdf', 1536000, 'application/pdf', '2020-12-01', NULL, 'ĐH Quốc gia Hà Nội', 1, 1, 1, '2024-01-20 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(14, 10, 'certificate', 'SHRM-CP Certificate', '/documents/user10/shrm.pdf', 768000, 'application/pdf', '2021-06-15', '2024-06-15', 'Society for Human Resource Management', 1, 1, 1, '2024-01-20 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(15, 12, 'contract', 'Hợp đồng thử việc', '/documents/user12/contract_probation.pdf', 1536000, 'application/pdf', '2025-01-01', '2025-03-31', 'Thử việc 3 tháng', 1, 1, 10, '2025-01-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(16, 12, 'id_card', 'CCCD', '/documents/user12/cccd.pdf', 512000, 'application/pdf', '2020-07-15', '2030-07-15', NULL, 1, 1, 10, '2025-01-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(17, 12, 'degree', 'Bằng cử nhân CNTT', '/documents/user12/degree.pdf', 1024000, 'application/pdf', '2024-06-15', NULL, 'ĐH Bách Khoa Hà Nội', 1, 1, 10, '2025-01-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(18, 12, 'medical', 'Giấy khám sức khỏe', '/documents/user12/medical.pdf', 256000, 'application/pdf', '2024-12-20', '2025-12-20', 'Khỏe mạnh', 1, 1, 10, '2025-01-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(19, 14, 'contract', 'Hợp đồng thử việc', '/documents/user14/contract_probation.pdf', 1536000, 'application/pdf', '2025-01-01', '2025-03-31', 'Thử việc 3 tháng', 1, 1, 10, '2025-01-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(20, 14, 'id_card', 'CCCD', '/documents/user14/cccd.pdf', 512000, 'application/pdf', '2021-01-10', '2031-01-10', NULL, 1, 1, 10, '2025-01-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(21, 14, 'degree', 'Bằng tốt nghiệp', '/documents/user14/degree.pdf', 1024000, 'application/pdf', '2024-07-01', NULL, 'ĐH FPT', 1, 0, NULL, NULL, '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(22, 15, 'contract', 'Hợp đồng lao động', '/documents/user15/contract.pdf', 2048000, 'application/pdf', '2025-02-01', '2028-01-31', NULL, 1, 1, 10, '2025-02-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL),
(23, 15, 'id_card', 'CCCD', '/documents/user15/cccd.pdf', 512000, 'application/pdf', '2019-09-20', '2029-09-20', NULL, 1, 1, 10, '2025-02-05 03:00:00', '2025-11-22 16:31:30', '2025-11-22 16:31:30', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `user_emergency_contacts`
--

DROP TABLE IF EXISTS `user_emergency_contacts`;
CREATE TABLE IF NOT EXISTS `user_emergency_contacts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `contact_name` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `relationship` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `phone_primary` varchar(20) COLLATE utf8mb4_general_ci NOT NULL,
  `phone_secondary` varchar(20) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_general_ci,
  `is_primary` tinyint(1) DEFAULT '0',
  `notes` text COLLATE utf8mb4_general_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_emergency_user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_emergency_contacts`
--

INSERT INTO `user_emergency_contacts` (`id`, `user_id`, `contact_name`, `relationship`, `phone_primary`, `phone_secondary`, `email`, `address`, `is_primary`, `notes`, `created_at`, `updated_at`) VALUES
(1, 1, 'Trần Thị Mai', 'Vợ', '0912345678', '0287654321', 'mai.tran@gmail.com', 'Số 10, Nguyễn Trãi, Hà Nội', 1, 'Liên hệ đầu tiên', '2025-11-22 16:31:30', '2025-11-22 16:31:30'),
(2, 2, 'Nguyễn Văn Hùng', 'Chồng', '0923456789', NULL, 'hung.nguyen@gmail.com', 'Số 20, Lê Lợi, TP.HCM', 1, NULL, '2025-11-22 16:31:30', '2025-11-22 16:31:30'),
(3, 2, 'Trần Thị Lan', 'Mẹ', '0934567890', NULL, NULL, 'Số 20, Lê Lợi, TP.HCM', 0, 'Liên hệ phụ', '2025-11-22 16:31:30', '2025-11-22 16:31:30'),
(4, 3, 'Phạm Thị Hoa', 'Vợ', '0945678901', '0236789012', 'hoa.pham@gmail.com', 'Số 30, Trần Phú, Đà Nẵng', 1, NULL, '2025-11-22 16:31:30', '2025-11-22 16:31:30'),
(5, 10, 'Lê Văn Minh', 'Chồng', '0956789012', NULL, 'minh.le@gmail.com', 'Số 15, Hoàng Diệu, Hà Nội', 1, 'Bác sĩ tại BV Bạch Mai', '2025-11-22 16:31:30', '2025-11-22 16:31:30'),
(6, 12, 'Nguyễn Thị Hằng', 'Mẹ', '0967890123', '0298765432', NULL, 'Số 5, Lý Thường Kiệt, Hà Nội', 1, NULL, '2025-11-22 16:31:30', '2025-11-22 16:31:30'),
(7, 13, 'Trần Văn Đức', 'Bố', '0978901234', NULL, 'duc.tran@gmail.com', 'Số 25, Hai Bà Trưng, TP.HCM', 1, NULL, '2025-11-22 16:31:30', '2025-11-22 16:31:30'),
(8, 14, 'Phạm Văn Tùng', 'Anh trai', '0989012345', NULL, 'tung.pham@gmail.com', 'Số 8, Điện Biên Phủ, Hà Nội', 1, 'Làm việc gần công ty', '2025-11-22 16:31:30', '2025-11-22 16:31:30'),
(9, 15, 'Lê Thị Thảo', 'Vợ', '0990123456', NULL, 'thao.le@gmail.com', 'Số 12, Nguyễn Huệ, TP.HCM', 1, NULL, '2025-11-22 16:31:30', '2025-11-22 16:31:30'),
(10, 16, 'Hoàng Văn Nam', 'Bố', '0901234567', '0287654321', NULL, 'Số 18, Lê Duẩn, Đà Nẵng', 1, NULL, '2025-11-22 16:31:30', '2025-11-22 16:31:30');

-- --------------------------------------------------------

--
-- Table structure for table `user_skills`
--

DROP TABLE IF EXISTS `user_skills`;
CREATE TABLE IF NOT EXISTS `user_skills` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `skill_name` varchar(255) COLLATE utf8mb4_general_ci NOT NULL,
  `skill_category` varchar(100) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `proficiency_level` enum('beginner','intermediate','advanced','expert') COLLATE utf8mb4_general_ci DEFAULT 'intermediate',
  `years_of_experience` int DEFAULT NULL,
  `last_used_date` date DEFAULT NULL,
  `certification_name` varchar(255) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `certification_url` varchar(500) COLLATE utf8mb4_general_ci DEFAULT NULL,
  `notes` text COLLATE utf8mb4_general_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_skills_user` (`user_id`),
  KEY `idx_skills_category` (`skill_category`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_skills`
--

INSERT INTO `user_skills` (`id`, `user_id`, `skill_name`, `skill_category`, `proficiency_level`, `years_of_experience`, `last_used_date`, `certification_name`, `certification_url`, `notes`, `created_at`, `updated_at`) VALUES
(1, 2, 'Microsoft Excel', 'Office', 'expert', 5, '2025-11-13', 'Excel Expert Certification', 'https://example.com/cert/excel', 'Thành thạo pivot, macro, VBA', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(2, 2, 'Kế toán tài chính', 'Accounting', 'advanced', 4, '2025-11-13', NULL, NULL, 'Có kinh nghiệm lập báo cáo tài chính', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(3, 2, 'SAP', 'Software', 'intermediate', 2, '2025-11-10', NULL, NULL, 'Đang học SAP FI/CO', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(4, 2, 'Misa Accounting', 'Software', 'expert', 4, '2025-11-13', NULL, NULL, 'Thành thạo phần mềm Misa', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(5, 3, 'Quản lý dự án', 'Management', 'advanced', 3, '2025-11-13', 'PMP', 'https://example.com/cert/pmp', 'PMP certified', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(6, 3, 'Agile/Scrum', 'Management', 'expert', 4, '2025-11-13', 'Scrum Master', 'https://example.com/cert/scrum', 'Certified Scrum Master', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(7, 3, 'Jira', 'Software', 'expert', 4, '2025-11-13', NULL, NULL, 'Admin Jira', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(8, 3, 'Microsoft Project', 'Software', 'advanced', 3, '2025-11-10', NULL, NULL, 'Lập kế hoạch dự án', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(9, 10, 'Luật lao động', 'HR', 'expert', 5, '2025-11-13', 'Labor Law Certificate', 'https://example.com/cert/labor', 'Cập nhật thường xuyên', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(10, 10, 'Tuyển dụng', 'HR', 'advanced', 4, '2025-11-13', NULL, NULL, 'Có kinh nghiệm tuyển dụng hàng trăm ứng viên', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(11, 10, 'Đào tạo và phát triển', 'HR', 'advanced', 4, '2025-11-12', NULL, NULL, 'Thiết kế chương trình đào tạo', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(12, 10, 'HR Software', 'Software', 'intermediate', 2, '2025-11-13', NULL, NULL, 'Sử dụng hệ thống HTN Cashflow', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(13, 12, 'JavaScript', 'Programming', 'advanced', 3, '2025-11-13', NULL, NULL, 'React, Node.js', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(14, 12, 'Python', 'Programming', 'intermediate', 2, '2025-11-10', NULL, NULL, 'Django, Flask', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(15, 12, 'SQL', 'Database', 'advanced', 3, '2025-11-13', NULL, NULL, 'MySQL, PostgreSQL', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(16, 12, 'Git', 'DevOps', 'advanced', 3, '2025-11-13', NULL, NULL, 'Version control', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(17, 13, 'Java', 'Programming', 'expert', 5, '2025-11-13', 'Oracle Certified Java Developer', 'https://example.com/cert/java', 'Spring Boot expert', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(18, 13, 'Microservices', 'Architecture', 'advanced', 4, '2025-11-13', NULL, NULL, 'Thiết kế kiến trúc microservices', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(19, 13, 'Docker', 'DevOps', 'advanced', 3, '2025-11-13', NULL, NULL, 'Containerization', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(20, 13, 'Kubernetes', 'DevOps', 'intermediate', 2, '2025-11-10', NULL, NULL, 'Đang học K8s', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(21, 14, 'HTML/CSS', 'Programming', 'intermediate', 1, '2025-11-13', NULL, NULL, 'Frontend basic', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(22, 14, 'JavaScript', 'Programming', 'beginner', 1, '2025-11-13', NULL, NULL, 'Đang học React', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(23, 14, 'Git', 'DevOps', 'beginner', 1, '2025-11-13', NULL, NULL, 'Basic commands', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(24, 15, 'Bán hàng', 'Sales', 'advanced', 3, '2025-11-13', NULL, NULL, 'B2B sales', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(25, 15, 'Customer Relationship', 'Sales', 'intermediate', 2, '2025-11-13', NULL, NULL, 'CRM management', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(26, 15, 'Đàm phán', 'Soft Skills', 'advanced', 3, '2025-11-12', NULL, NULL, 'Kỹ năng thương lượng tốt', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(27, 16, 'Microsoft Office', 'Office', 'advanced', 2, '2025-11-13', NULL, NULL, 'Word, Excel, PowerPoint', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(28, 16, 'Tổ chức sự kiện', 'Administration', 'intermediate', 2, '2025-11-10', NULL, NULL, 'Tổ chức events công ty', '2025-11-22 16:31:29', '2025-11-22 16:31:29'),
(29, 16, 'Quản lý văn phòng', 'Administration', 'intermediate', 2, '2025-11-13', NULL, NULL, 'Quản lý văn phòng phẩm, tài sản', '2025-11-22 16:31:29', '2025-11-22 16:31:29');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `knowledge_base`
--
ALTER TABLE `knowledge_base` ADD FULLTEXT KEY `idx_kb_search` (`title`,`content`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `attendance_adjustment_requests`
--
ALTER TABLE `attendance_adjustment_requests`
  ADD CONSTRAINT `fk_adjustment_approver` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_adjustment_rejecter` FOREIGN KEY (`rejected_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_adjustment_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `attendance_corrections`
--
ALTER TABLE `attendance_corrections`
  ADD CONSTRAINT `fk_corrections_approver` FOREIGN KEY (`approver_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `devices`
--
ALTER TABLE `devices`
  ADD CONSTRAINT `devices_ibfk_1` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `disciplinary_actions`
--
ALTER TABLE `disciplinary_actions`
  ADD CONSTRAINT `disciplinary_actions_ibfk_1` FOREIGN KEY (`payroll_record_id`) REFERENCES `payroll_records` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_disc_issuer` FOREIGN KEY (`issued_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_disc_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `employee_payroll_components`
--
ALTER TABLE `employee_payroll_components`
  ADD CONSTRAINT `employee_payroll_components_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `employee_payroll_components_ibfk_2` FOREIGN KEY (`component_id`) REFERENCES `payroll_components` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `it_teams`
--
ALTER TABLE `it_teams`
  ADD CONSTRAINT `it_teams_ibfk_1` FOREIGN KEY (`team_lead_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `it_team_members`
--
ALTER TABLE `it_team_members`
  ADD CONSTRAINT `it_team_members_ibfk_1` FOREIGN KEY (`team_id`) REFERENCES `it_teams` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `it_team_members_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `knowledge_base`
--
ALTER TABLE `knowledge_base`
  ADD CONSTRAINT `fk_kb_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `leave_balances`
--
ALTER TABLE `leave_balances`
  ADD CONSTRAINT `leave_balances_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `leave_early_requests`
--
ALTER TABLE `leave_early_requests`
  ADD CONSTRAINT `leave_early_requests_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `leave_early_requests_ibfk_2` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `overtime_requests`
--
ALTER TABLE `overtime_requests`
  ADD CONSTRAINT `fk_ot_approver` FOREIGN KEY (`approver_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_ot_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `performance_criteria`
--
ALTER TABLE `performance_criteria`
  ADD CONSTRAINT `fk_criteria_review` FOREIGN KEY (`review_id`) REFERENCES `performance_reviews` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `performance_reviews`
--
ALTER TABLE `performance_reviews`
  ADD CONSTRAINT `fk_review_approver` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_review_reviewer` FOREIGN KEY (`reviewer_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_review_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `rewards_recognitions`
--
ALTER TABLE `rewards_recognitions`
  ADD CONSTRAINT `fk_reward_awarder` FOREIGN KEY (`awarded_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_reward_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `rewards_recognitions_ibfk_1` FOREIGN KEY (`payroll_record_id`) REFERENCES `payroll_records` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `salary_adjustments`
--
ALTER TABLE `salary_adjustments`
  ADD CONSTRAINT `fk_salary_approver` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_salary_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `shift_assignments`
--
ALTER TABLE `shift_assignments`
  ADD CONSTRAINT `fk_shift_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_shift_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `tickets`
--
ALTER TABLE `tickets`
  ADD CONSTRAINT `tickets_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `ticket_categories` (`id`),
  ADD CONSTRAINT `tickets_ibfk_2` FOREIGN KEY (`requester_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `tickets_ibfk_3` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `tickets_ibfk_4` FOREIGN KEY (`assigned_team_id`) REFERENCES `it_teams` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `ticket_activities`
--
ALTER TABLE `ticket_activities`
  ADD CONSTRAINT `ticket_activities_ibfk_1` FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `ticket_activities_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `ticket_attachments`
--
ALTER TABLE `ticket_attachments`
  ADD CONSTRAINT `ticket_attachments_ibfk_1` FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `ticket_attachments_ibfk_2` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `ticket_categories`
--
ALTER TABLE `ticket_categories`
  ADD CONSTRAINT `ticket_categories_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `ticket_categories` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `ticket_notifications`
--
ALTER TABLE `ticket_notifications`
  ADD CONSTRAINT `ticket_notifications_ibfk_1` FOREIGN KEY (`ticket_id`) REFERENCES `tickets` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `ticket_notifications_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `training_enrollments`
--
ALTER TABLE `training_enrollments`
  ADD CONSTRAINT `fk_enrollment_training` FOREIGN KEY (`training_id`) REFERENCES `training_programs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_enrollment_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_training_enrollment_evaluator` FOREIGN KEY (`evaluated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `training_programs`
--
ALTER TABLE `training_programs`
  ADD CONSTRAINT `fk_training_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `user_documents`
--
ALTER TABLE `user_documents`
  ADD CONSTRAINT `fk_doc_uploaded_by` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_doc_verified_by` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fk_user_doc_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_emergency_contacts`
--
ALTER TABLE `user_emergency_contacts`
  ADD CONSTRAINT `fk_emergency_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_skills`
--
ALTER TABLE `user_skills`
  ADD CONSTRAINT `fk_skill_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
