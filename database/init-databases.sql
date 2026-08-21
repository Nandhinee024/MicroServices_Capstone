-- ==========================================================
-- Microservices Database Initialization Script (MySQL)
-- Creates separate databases for all 5 domain microservices
-- ==========================================================

-- 1. User Service Database
CREATE DATABASE IF NOT EXISTS user_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2. Post Service Database
CREATE DATABASE IF NOT EXISTS post_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 3. Comment Service Database
CREATE DATABASE IF NOT EXISTS comment_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 4. Like Service Database
CREATE DATABASE IF NOT EXISTS like_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 5. Notification Service Database
CREATE DATABASE IF NOT EXISTS notification_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ==========================================================
-- Sample Initial Seed Data (Optional - JPA will auto-create schema)
-- ==========================================================

USE user_db;
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(255),
    bio VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (username, email, full_name, avatar_url, bio) 
SELECT 'alex_dev', 'alex@example.com', 'Alex Rivera', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'Full-stack engineer & microservices enthusiast 🚀'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'alex_dev');

INSERT INTO users (username, email, full_name, avatar_url, bio) 
SELECT 'sarah_codes', 'sarah@example.com', 'Sarah Chen', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', 'Cloud Architect & Open Source Contributor ☁️'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'sarah_codes');

INSERT INTO users (username, email, full_name, avatar_url, bio) 
SELECT 'marcus_tech', 'marcus@example.com', 'Marcus Johnson', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'Building scalable distributed systems with Spring & React ✨'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'marcus_tech');
