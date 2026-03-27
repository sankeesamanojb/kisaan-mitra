// routes/market.js
const express = require('express');
const router = express.Router();
const { body, validationResult, query } = require('express-validator');
const { DataTypes } = require('sequelize');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const sequelize = require('../config/database');

// Market Price Model
const MarketPrice = sequelize.define('MarketPrice', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  crop_name: { type: DataTypes.STRING(100), allowNull: false },
  variety: { type: DataTypes.STRING(100) },
  market_name: { type: DataTypes.STRING(150), allowNull: false },
  state: { type: DataTypes.STRING(100), allowNull: false },
  district: { type: DataTypes.STRING(100) },
  price_per_quintal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  min_price: { type: DataTypes.DECIMAL(10, 2) },
  max_price: { type: DataTypes.DECIMAL(10, 2) },
  unit: { type: DataTypes.ENUM('quintal', 'kg', 'ton'), defaultValue: 'quintal' },
  date_recorded: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
  source: { type: DataTypes.STRING(200), defaultValue: 'Agmarknet' },
  created_by: { type: DataTypes.INTEGER },
}, { tableName: 'market_prices', timestamps: true });

/**
 * @swagger
 * /api/market/prices:
 *   get:
 *     summary: Get current market prices (filterable)
 *     tags: [Market]
 *     parameters:
 *       - in: query
 *         name: state
 *         schema: { type: string }
 *       - in: query
 *         name: crop
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Paginated list of market prices
 */
router.get('/prices', async (req, res) => {
  const { state, crop, page = 1, limit = 20 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const where = {};
  if (state) where.state = state;
  if (crop) where.crop_name = { [require('sequelize').Op.like]: `%${crop}%` };

  try {
    const { count, rows } = await MarketPrice.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['date_recorded', 'DESC']],
    });

    res.json({
      success: true,
      total: count,
      page: parseInt(page),
      pages: Math.ceil(count / limit),
      prices: rows,
    });
  } catch (err) {
    console.error('Fetch prices error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch market prices.' });
  }
});

/**
 * @swagger
 * /api/market/prices/{id}:
 *   get:
 *     summary: Get a single market price entry
 *     tags: [Market]
 */
router.get('/prices/:id', async (req, res) => {
  try {
    const price = await MarketPrice.findByPk(req.params.id);
    if (!price) return res.status(404).json({ success: false, message: 'Price record not found.' });
    res.json({ success: true, data: price });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

/**
 * @swagger
 * /api/market/prices:
 *   post:
 *     summary: Add new market price (Admin only)
 *     tags: [Market]
 *     security:
 *       - BearerAuth: []
 */
router.post('/prices', authenticateToken, requireAdmin, [
  body('crop_name').trim().notEmpty().withMessage('Crop name is required'),
  body('market_name').trim().notEmpty().withMessage('Market name is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
  body('price_per_quintal').isFloat({ min: 1 }).withMessage('Price must be a positive number'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const price = await MarketPrice.create({ ...req.body, created_by: req.user.id });
    res.status(201).json({ success: true, message: 'Price added successfully.', data: price });
  } catch (err) {
    console.error('Create price error:', err);
    res.status(500).json({ success: false, message: 'Failed to add price.' });
  }
});

/**
 * @swagger
 * /api/market/prices/{id}:
 *   put:
 *     summary: Update market price (Admin only)
 *     tags: [Market]
 *     security:
 *       - BearerAuth: []
 */
router.put('/prices/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const price = await MarketPrice.findByPk(req.params.id);
    if (!price) return res.status(404).json({ success: false, message: 'Price record not found.' });

    await price.update(req.body);
    res.json({ success: true, message: 'Price updated successfully.', data: price });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update price.' });
  }
});

/**
 * @swagger
 * /api/market/prices/{id}:
 *   delete:
 *     summary: Delete market price (Admin only)
 *     tags: [Market]
 *     security:
 *       - BearerAuth: []
 */
router.delete('/prices/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const price = await MarketPrice.findByPk(req.params.id);
    if (!price) return res.status(404).json({ success: false, message: 'Price record not found.' });

    await price.destroy();
    res.json({ success: true, message: 'Price record deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete price.' });
  }
});

module.exports = { router, MarketPrice };
