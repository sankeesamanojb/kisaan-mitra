// routes/auth.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// User Model (inline for portability)
const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  phone: { type: DataTypes.STRING(15), unique: true, allowNull: false },
  email: { type: DataTypes.STRING(150), unique: true, allowNull: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  state: { type: DataTypes.STRING(100) },
  district: { type: DataTypes.STRING(100) },
  language: { type: DataTypes.ENUM('hindi', 'english', 'telugu', 'marathi', 'punjabi'), defaultValue: 'english' },
  role: { type: DataTypes.ENUM('farmer', 'admin'), defaultValue: 'farmer' },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: 'users', timestamps: false });

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new farmer
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, phone, password]
 *             properties:
 *               name: { type: string, example: "Ramesh Kumar" }
 *               phone: { type: string, example: "9876543210" }
 *               email: { type: string, example: "ramesh@email.com" }
 *               password: { type: string, minLength: 6 }
 *               state: { type: string, example: "Punjab" }
 *               district: { type: string, example: "Ludhiana" }
 *               language: { type: string, enum: [hindi, english, telugu, marathi, punjabi] }
 *     responses:
 *       201:
 *         description: Farmer registered successfully
 *       400:
 *         description: Validation error or phone already registered
 */
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('phone').isMobilePhone('en-IN').withMessage('Valid Indian phone number required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('email').optional().isEmail().withMessage('Invalid email format'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { name, phone, email, password, state, district, language } = req.body;

  try {
    const existing = await User.findOne({ where: { phone } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Phone number already registered.' });
    }

    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(password, salt);

    const user = await User.create({ name, phone, email, password_hash, state, district, language });

    const token = jwt.sign(
      { id: user.id, phone: user.phone, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to Kisaan Mitra.',
      token,
      user: { id: user.id, name: user.name, phone: user.phone, role: user.role, state: user.state },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login farmer and receive JWT token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [phone, password]
 *             properties:
 *               phone: { type: string, example: "9876543210" }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Login successful, returns JWT token
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', [
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { phone, password } = req.body;

  try {
    const user = await User.findOne({ where: { phone } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid phone or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid phone or password.' });
    }

    const token = jwt.sign(
      { id: user.id, phone: user.phone, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: { id: user.id, name: user.name, phone: user.phone, role: user.role, state: user.state, district: user.district, language: user.language },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

module.exports = { router, User };
