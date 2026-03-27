-- ============================================================
-- Kisaan Mitra Database Schema
-- MySQL 8.0+ Compatible
-- Run: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS kisaan_mitra CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kisaan_mitra;

-- ─── Users Table ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    phone           VARCHAR(15) NOT NULL UNIQUE COMMENT 'Indian mobile number',
    email           VARCHAR(150) UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    state           VARCHAR(100),
    district        VARCHAR(100),
    language        ENUM('hindi', 'english', 'telugu', 'marathi', 'punjabi') DEFAULT 'english',
    role            ENUM('farmer', 'admin') NOT NULL DEFAULT 'farmer',
    profile_photo   VARCHAR(255),
    farm_size_acres DECIMAL(8,2) COMMENT 'Total farm size in acres',
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_phone (phone),
    INDEX idx_state (state)
) ENGINE=InnoDB COMMENT='Registered farmers and admins';

-- ─── Market Prices Table ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS market_prices (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    crop_name           VARCHAR(100) NOT NULL,
    variety             VARCHAR(100) COMMENT 'Crop variety (e.g., HD-2967 for wheat)',
    market_name         VARCHAR(150) NOT NULL COMMENT 'APMC/Mandi name',
    state               VARCHAR(100) NOT NULL,
    district            VARCHAR(100),
    price_per_quintal   DECIMAL(10,2) NOT NULL COMMENT 'Modal/average price in INR',
    min_price           DECIMAL(10,2),
    max_price           DECIMAL(10,2),
    unit                ENUM('quintal', 'kg', 'ton') DEFAULT 'quintal',
    date_recorded       DATE NOT NULL DEFAULT (CURDATE()),
    source              VARCHAR(200) DEFAULT 'Agmarknet',
    created_by          INT,
    createdAt           DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt           DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_crop_state (crop_name, state),
    INDEX idx_date (date_recorded)
) ENGINE=InnoDB COMMENT='Daily market arrival prices from mandis';

-- ─── Pest Detection History Table ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pest_detections (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    image_path      VARCHAR(255) NOT NULL,
    crop_type       VARCHAR(100),
    detected_pest   VARCHAR(150),
    pest_type       ENUM('fungal', 'insect', 'viral', 'bacterial', 'nutrient_deficiency', 'unknown') DEFAULT 'unknown',
    confidence      DECIMAL(5,2) COMMENT 'Detection confidence percentage',
    treatment_given TEXT COMMENT 'JSON array of treatment recommendations',
    severity        ENUM('low', 'moderate', 'high', 'critical') DEFAULT 'moderate',
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_date (created_at)
) ENGINE=InnoDB COMMENT='History of pest/disease detection requests';

-- ─── Crop Recommendations History ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS crop_recommendations (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    soil_type       VARCHAR(50) NOT NULL,
    season          ENUM('kharif', 'rabi', 'zaid') NOT NULL,
    state           VARCHAR(100) NOT NULL,
    district        VARCHAR(100),
    rainfall        ENUM('low', 'moderate', 'high'),
    recommendations JSON COMMENT 'Recommended crops array',
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_season (user_id, season)
) ENGINE=InnoDB COMMENT='History of crop recommendation queries';

-- ─── Schemes Table (for dynamic admin updates) ────────────────────────────────
CREATE TABLE IF NOT EXISTS schemes (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    full_name       VARCHAR(255) NOT NULL,
    hindi_name      VARCHAR(255),
    category        VARCHAR(100) NOT NULL,
    benefit         TEXT NOT NULL,
    beneficiary     TEXT,
    documents       TEXT COMMENT 'JSON array of required documents',
    how_to_apply    TEXT,
    website         VARCHAR(255),
    helpline        VARCHAR(100),
    launched        DATE,
    ministry        VARCHAR(255),
    status          ENUM('active', 'inactive', 'upcoming') DEFAULT 'active',
    tags            VARCHAR(500) COMMENT 'Comma-separated tags',
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_status (status)
) ENGINE=InnoDB COMMENT='Government welfare schemes for farmers';

-- ─── Feedback Table ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS feedback (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT,
    feature     VARCHAR(100),
    rating      TINYINT CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='User feedback and ratings';
