-- Set character set to utf8mb4
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `book_management` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `book_management`;

-- Users Table
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  `password` VARCHAR(255) NOT NULL COMMENT '密码',
  `is_admin` BOOLEAN NOT NULL DEFAULT FALSE COMMENT '是否管理员',
  `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 1-正常, 0-停用',
  `violation_count` INT NOT NULL DEFAULT 0 COMMENT '违规总数',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Books Table
DROP TABLE IF EXISTS `books`;
CREATE TABLE `books` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(100) NOT NULL COMMENT '书名',
  `author` VARCHAR(100) NOT NULL COMMENT '作者',
  `description` TEXT COMMENT '简介',
  `total_stock` INT NOT NULL DEFAULT 1 COMMENT '总库存',
  `available_stock` INT NOT NULL DEFAULT 1 COMMENT '可用库存',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Borrow Records Table
DROP TABLE IF EXISTS `borrow_records`;
CREATE TABLE `borrow_records` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NOT NULL COMMENT '用户ID',
  `book_id` BIGINT NOT NULL COMMENT '图书ID',
  `borrow_date` DATETIME NOT NULL COMMENT '借阅时间',
  `due_date` DATETIME NOT NULL COMMENT '应还时间 (借阅后7天)',
  `return_date` DATETIME COMMENT '实际归还时间',
  `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-借阅中, 1-已按时归还, 2-逾期归还, 3-未还逾期',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Seed Data
-- 1. Admin
INSERT INTO `users` (`username`, `password`, `is_admin`, `status`, `violation_count`) VALUES 
('admin', '123456', TRUE, 1, 0),
('testuser', '123456', FALSE, 1, 0),
('baduser', '123456', FALSE, 0, 3); -- Suspended user

-- 2. Books
INSERT INTO `books` (`title`, `author`, `description`, `total_stock`, `available_stock`) VALUES 
('西游记', '吴承恩', '中国古典四大名著之一', 5, 5),
('三国演义', '罗贯中', '中国古典四大名著之一', 3, 3),
('水浒传', '施耐庵', '中国古典四大名著之一', 4, 3),
('红楼梦', '曹雪芹', '中国古典四大名著之一', 2, 2),
('三体', '刘慈欣', '科幻小说巨作', 10, 10),
('百年孤独', '加西亚·马尔克斯', '魔幻现实主义代表作', 6, 6);

-- 3. Borrow Records for tests
-- testuser is currently borrowing 水浒传 (Not overdue yet)
INSERT INTO `borrow_records` (`user_id`, `book_id`, `borrow_date`, `due_date`, `status`) VALUES 
(2, 3, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_ADD(NOW(), INTERVAL 5 DAY), 0);

-- testuser borrowed 三体 and overdued, already returned
INSERT INTO `borrow_records` (`user_id`, `book_id`, `borrow_date`, `due_date`, `return_date`, `status`) VALUES 
(2, 5, DATE_SUB(NOW(), INTERVAL 20 DAY), DATE_SUB(NOW(), INTERVAL 13 DAY), DATE_SUB(NOW(), INTERVAL 10 DAY), 2);

-- baduser is currently borrowing 西游记, but it is heavily overdue, user is suspended
INSERT INTO `borrow_records` (`user_id`, `book_id`, `borrow_date`, `due_date`, `status`) VALUES 
(3, 1, DATE_SUB(NOW(), INTERVAL 30 DAY), DATE_SUB(NOW(), INTERVAL 23 DAY), 3);

SET FOREIGN_KEY_CHECKS = 1;
