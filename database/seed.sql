-- ============================================================
-- Kisaan Mitra Seed Data
-- Run AFTER schema.sql: mysql -u root -p kisaan_mitra < seed.sql
-- ============================================================

USE kisaan_mitra;

-- ─── Admin User (password: Admin@123) ────────────────────────────────────────
-- bcrypt hash for "Admin@123" with 12 rounds
INSERT IGNORE INTO users (name, phone, email, password_hash, state, district, language, role) VALUES
('Admin User',      '9999999999', 'admin@kisaanmitra.in', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TsCb7M.8N1wQ0y7X5nMfSqz.Hu0y', 'Delhi',   'New Delhi', 'english', 'admin'),
('Ramesh Kumar',    '9876543210', 'ramesh@email.com',     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TsCb7M.8N1wQ0y7X5nMfSqz.Hu0y', 'Punjab',  'Ludhiana', 'punjabi', 'farmer'),
('Sunita Devi',     '8765432109', 'sunita@email.com',     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TsCb7M.8N1wQ0y7X5nMfSqz.Hu0y', 'Haryana', 'Karnal',   'hindi',   'farmer'),
('Venkatesh Rao',   '7654321098', 'venkat@email.com',     '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TsCb7M.8N1wQ0y7X5nMfSqz.Hu0y', 'Andhra Pradesh', 'Guntur', 'telugu', 'farmer'),
('Priya Patil',     '6543210987', 'priya@email.com',      '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TsCb7M.8N1wQ0y7X5nMfSqz.Hu0y', 'Maharashtra', 'Pune',  'marathi', 'farmer');

-- NOTE: Seeded password for all users = "Admin@123"
-- Change passwords immediately in production!

-- ─── Market Prices Seed Data ──────────────────────────────────────────────────
INSERT INTO market_prices (crop_name, variety, market_name, state, district, price_per_quintal, min_price, max_price, unit, date_recorded, source) VALUES
-- Punjab - Wheat
('Wheat',    'HD-2967',    'Khanna Mandi',       'Punjab',        'Ludhiana',    2350.00, 2200.00, 2500.00, 'quintal', CURDATE(), 'Agmarknet'),
('Wheat',    'PBW-343',    'Amritsar Mandi',     'Punjab',        'Amritsar',    2300.00, 2150.00, 2450.00, 'quintal', CURDATE(), 'Agmarknet'),
-- Haryana - Wheat
('Wheat',    'WH-711',     'Karnal Mandi',       'Haryana',       'Karnal',      2280.00, 2100.00, 2420.00, 'quintal', CURDATE(), 'Agmarknet'),
-- UP - Paddy
('Paddy',    'PR-106',     'Lucknow Mandi',      'Uttar Pradesh', 'Lucknow',     1850.00, 1700.00, 2000.00, 'quintal', CURDATE(), 'Agmarknet'),
('Paddy',    'Sona Masuri','Warangal Mandi',     'Telangana',     'Warangal',    1950.00, 1800.00, 2100.00, 'quintal', CURDATE(), 'Agmarknet'),
-- Maharashtra - Cotton
('Cotton',   'Bt Cotton',  'Akola Mandi',        'Maharashtra',   'Akola',       6800.00, 6500.00, 7200.00, 'quintal', CURDATE(), 'Agmarknet'),
('Cotton',   'Bt Cotton',  'Amravati Mandi',     'Maharashtra',   'Amravati',    6750.00, 6400.00, 7100.00, 'quintal', CURDATE(), 'Agmarknet'),
-- Rajasthan - Mustard
('Mustard',  'RH-749',     'Jaipur Mandi',       'Rajasthan',     'Jaipur',      5800.00, 5500.00, 6100.00, 'quintal', CURDATE(), 'Agmarknet'),
('Mustard',  'Varuna',     'Alwar Mandi',        'Rajasthan',     'Alwar',       5720.00, 5400.00, 6000.00, 'quintal', CURDATE(), 'Agmarknet'),
-- MP - Soybean
('Soybean',  'JS-335',     'Indore Mandi',       'Madhya Pradesh','Indore',      4700.00, 4400.00, 5000.00, 'quintal', CURDATE(), 'Agmarknet'),
-- AP - Maize
('Maize',    'HQPM-1',     'Nizamabad Mandi',    'Telangana',     'Nizamabad',   2150.00, 1950.00, 2350.00, 'quintal', CURDATE(), 'Agmarknet'),
-- Vegetable prices
('Onion',    'Nashik Red', 'Pune APMC',          'Maharashtra',   'Pune',         900.00,  700.00, 1200.00, 'quintal', CURDATE(), 'Agmarknet'),
('Tomato',   'Deshi',      'Kolar Mandi',        'Karnataka',     'Kolar',        650.00,  450.00,  900.00, 'quintal', CURDATE(), 'Agmarknet'),
('Potato',   'Kufri Jyoti','Agra Mandi',         'Uttar Pradesh', 'Agra',        1100.00,  900.00, 1400.00, 'quintal', CURDATE(), 'Agmarknet'),
-- Sugar Cane
('Sugarcane','Co-0238',    'Muzaffarnagar APMC', 'Uttar Pradesh', 'Muzaffarnagar', 355.00,  315.00,  380.00, 'quintal', CURDATE(), 'UPPCL');

-- ─── Sample Crop Recommendation History ───────────────────────────────────────
INSERT INTO crop_recommendations (user_id, soil_type, season, state, district, rainfall, recommendations) VALUES
(2, 'loamy', 'rabi',   'Punjab',      'Ludhiana', 'moderate', '["Wheat","Mustard","Chickpea"]'),
(3, 'black', 'kharif', 'Maharashtra', 'Akola',    'moderate', '["Cotton","Soybean","Jowar"]'),
(4, 'clay',  'kharif', 'Andhra Pradesh', 'Guntur','high',     '["Paddy","Maize","Sugarcane"]');

-- ─── Sample Feedback ──────────────────────────────────────────────────────────
INSERT INTO feedback (user_id, feature, rating, comment) VALUES
(2, 'crop_recommendation', 5, 'Very accurate suggestion for wheat in Punjab!'),
(3, 'market_prices',       4, 'Prices match Akola mandi rates. Helpful.'),
(4, 'pest_detection',      4, 'Detected rice blast correctly. Treatment was useful.');

-- Verify seed data
SELECT 'Users seeded:' as info, COUNT(*) as count FROM users
UNION ALL
SELECT 'Market prices seeded:', COUNT(*) FROM market_prices
UNION ALL
SELECT 'Recommendations seeded:', COUNT(*) FROM crop_recommendations;
