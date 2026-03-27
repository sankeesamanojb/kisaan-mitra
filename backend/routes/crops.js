// routes/crops.js
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');

// ─── Rule-Based Crop Recommendation Engine ───────────────────────────────────
// Covers major Indian crop zones: Kharif, Rabi, Zaid seasons
const CROP_DATABASE = [
  {
    name: 'Paddy (Rice)',
    hindi: 'धान',
    season: ['kharif'],
    soil: ['clay', 'loamy', 'alluvial'],
    states: ['West Bengal', 'Punjab', 'Uttar Pradesh', 'Andhra Pradesh', 'Telangana', 'Odisha', 'Bihar'],
    rainfall: 'high',
    temperature: '22-35°C',
    duration: '90-150 days',
    msp_per_quintal: 2183,
    tips: 'Transplant seedlings after 25-30 days. Maintain 5cm water level during tillering.',
    image: '🌾',
  },
  {
    name: 'Wheat',
    hindi: 'गेहूँ',
    season: ['rabi'],
    soil: ['loamy', 'clay', 'alluvial'],
    states: ['Punjab', 'Haryana', 'Uttar Pradesh', 'Madhya Pradesh', 'Rajasthan', 'Bihar'],
    rainfall: 'moderate',
    temperature: '10-25°C',
    duration: '110-130 days',
    msp_per_quintal: 2275,
    tips: 'Sow between Nov 1-15 for best yield. Apply first irrigation at crown root initiation stage.',
    image: '🌿',
  },
  {
    name: 'Cotton',
    hindi: 'कपास',
    season: ['kharif'],
    soil: ['black', 'loamy'],
    states: ['Gujarat', 'Maharashtra', 'Telangana', 'Andhra Pradesh', 'Punjab', 'Haryana', 'Rajasthan'],
    rainfall: 'moderate',
    temperature: '25-35°C',
    duration: '160-180 days',
    msp_per_quintal: 6620,
    tips: 'Use Bt cotton seeds for bollworm resistance. Avoid waterlogging.',
    image: '🌱',
  },
  {
    name: 'Maize (Corn)',
    hindi: 'मक्का',
    season: ['kharif', 'rabi', 'zaid'],
    soil: ['loamy', 'sandy-loam', 'alluvial'],
    states: ['Karnataka', 'Andhra Pradesh', 'Telangana', 'Rajasthan', 'Maharashtra', 'Bihar', 'Uttar Pradesh'],
    rainfall: 'moderate',
    temperature: '18-32°C',
    duration: '75-100 days',
    msp_per_quintal: 2090,
    tips: 'Apply nitrogen in 3 splits. Harvest when grain moisture is below 20%.',
    image: '🌽',
  },
  {
    name: 'Soybean',
    hindi: 'सोयाबीन',
    season: ['kharif'],
    soil: ['loamy', 'black', 'alluvial'],
    states: ['Madhya Pradesh', 'Maharashtra', 'Rajasthan', 'Karnataka'],
    rainfall: 'moderate',
    temperature: '20-30°C',
    duration: '95-115 days',
    msp_per_quintal: 4600,
    tips: 'Treat seeds with Rhizobium culture for nitrogen fixation. Avoid waterlogged fields.',
    image: '🫘',
  },
  {
    name: 'Sugarcane',
    hindi: 'गन्ना',
    season: ['kharif', 'rabi'],
    soil: ['loamy', 'alluvial', 'clay'],
    states: ['Uttar Pradesh', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Bihar', 'Punjab'],
    rainfall: 'high',
    temperature: '20-35°C',
    duration: '300-365 days',
    msp_per_quintal: 315,
    tips: 'Plant setts with 2-3 buds. Earthing up at 30 and 60 days is crucial.',
    image: '🎋',
  },
  {
    name: 'Mustard',
    hindi: 'सरसों',
    season: ['rabi'],
    soil: ['loamy', 'sandy-loam', 'alluvial'],
    states: ['Rajasthan', 'Uttar Pradesh', 'Haryana', 'Punjab', 'Madhya Pradesh', 'West Bengal'],
    rainfall: 'low',
    temperature: '7-25°C',
    duration: '110-140 days',
    msp_per_quintal: 5650,
    tips: 'Sow in October-November. Apply boron micronutrient to prevent hollow heart.',
    image: '🌻',
  },
  {
    name: 'Chickpea (Chana)',
    hindi: 'चना',
    season: ['rabi'],
    soil: ['loamy', 'sandy-loam', 'black'],
    states: ['Madhya Pradesh', 'Rajasthan', 'Maharashtra', 'Uttar Pradesh', 'Karnataka', 'Andhra Pradesh'],
    rainfall: 'low',
    temperature: '15-25°C',
    duration: '90-110 days',
    msp_per_quintal: 5440,
    tips: 'Rhizobium inoculation increases yield by 15-20%. Avoid excess moisture.',
    image: '🫛',
  },
  {
    name: 'Onion',
    hindi: 'प्याज़',
    season: ['rabi', 'kharif'],
    soil: ['loamy', 'sandy-loam'],
    states: ['Maharashtra', 'Madhya Pradesh', 'Karnataka', 'Gujarat', 'Bihar'],
    rainfall: 'low',
    temperature: '13-25°C',
    duration: '90-120 days',
    msp_per_quintal: 800,
    tips: 'Transplant 6-8 week old seedlings. Avoid irrigation 15 days before harvest.',
    image: '🧅',
  },
  {
    name: 'Tomato',
    hindi: 'टमाटर',
    season: ['kharif', 'rabi', 'zaid'],
    soil: ['loamy', 'sandy-loam', 'alluvial'],
    states: ['Andhra Pradesh', 'Karnataka', 'Maharashtra', 'Telangana', 'Odisha'],
    rainfall: 'moderate',
    temperature: '18-27°C',
    duration: '60-100 days',
    msp_per_quintal: 700,
    tips: 'Use drip irrigation for water efficiency. Stake plants to prevent lodging.',
    image: '🍅',
  },
  {
    name: 'Jowar (Sorghum)',
    hindi: 'ज्वार',
    season: ['kharif', 'rabi'],
    soil: ['black', 'loamy', 'sandy-loam'],
    states: ['Maharashtra', 'Karnataka', 'Andhra Pradesh', 'Rajasthan', 'Tamil Nadu'],
    rainfall: 'low',
    temperature: '26-32°C',
    duration: '90-120 days',
    msp_per_quintal: 3180,
    tips: 'Drought-tolerant crop. Apply pre-emergence herbicide for weed control.',
    image: '🌾',
  },
  {
    name: 'Bajra (Pearl Millet)',
    hindi: 'बाजरा',
    season: ['kharif'],
    soil: ['sandy', 'sandy-loam', 'loamy'],
    states: ['Rajasthan', 'Uttar Pradesh', 'Haryana', 'Gujarat', 'Maharashtra'],
    rainfall: 'low',
    temperature: '25-35°C',
    duration: '70-90 days',
    msp_per_quintal: 2500,
    tips: 'Best crop for arid/semi-arid regions. Tolerates poor soil fertility.',
    image: '🌿',
  },
];

/**
 * @swagger
 * /api/crops/recommend:
 *   post:
 *     summary: Get AI-assisted crop recommendations
 *     tags: [Crops]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [soil_type, season, state]
 *             properties:
 *               soil_type:
 *                 type: string
 *                 enum: [clay, loamy, sandy, black, alluvial, sandy-loam]
 *               season:
 *                 type: string
 *                 enum: [kharif, rabi, zaid]
 *               state:
 *                 type: string
 *                 example: "Punjab"
 *               rainfall:
 *                 type: string
 *                 enum: [low, moderate, high]
 *     responses:
 *       200:
 *         description: List of recommended crops with details and MSP
 */
router.post('/recommend', authenticateToken, [
  body('soil_type').isIn(['clay', 'loamy', 'sandy', 'black', 'alluvial', 'sandy-loam']).withMessage('Invalid soil type'),
  body('season').isIn(['kharif', 'rabi', 'zaid']).withMessage('Season must be kharif, rabi, or zaid'),
  body('state').trim().notEmpty().withMessage('State is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { soil_type, season, state, rainfall } = req.body;

  const recommendations = CROP_DATABASE.filter(crop => {
    const seasonMatch = crop.season.includes(season);
    const soilMatch = crop.soil.includes(soil_type);
    const stateMatch = crop.states.some(s => s.toLowerCase().includes(state.toLowerCase()));
    const rainfallMatch = !rainfall || crop.rainfall === rainfall;

    // Score-based matching: state+soil+season = perfect; any 2 = good
    return seasonMatch && soilMatch && (stateMatch || rainfallMatch);
  });

  // Fallback: return season-only matches if no exact match
  const fallback = recommendations.length === 0
    ? CROP_DATABASE.filter(c => c.season.includes(season)).slice(0, 4)
    : recommendations;

  res.json({
    success: true,
    query: { soil_type, season, state, rainfall },
    count: fallback.length,
    recommendations: fallback.map(c => ({
      name: c.name,
      hindi_name: c.hindi,
      season: c.season,
      temperature: c.temperature,
      duration: c.duration,
      msp_per_quintal: `₹${c.msp_per_quintal}`,
      cultivation_tips: c.tips,
      icon: c.image,
      suitability_score: recommendations.includes(c) ? 'High' : 'Moderate',
    })),
    message: fallback.length > 0
      ? `Found ${fallback.length} suitable crops for ${season} season in ${state}`
      : 'No exact matches found. Showing general recommendations.',
  });
});

/**
 * @swagger
 * /api/crops/list:
 *   get:
 *     summary: Get all crops in database
 *     tags: [Crops]
 *     responses:
 *       200:
 *         description: Full crop list
 */
router.get('/list', (req, res) => {
  res.json({
    success: true,
    crops: CROP_DATABASE.map(c => ({
      name: c.name,
      hindi: c.hindi,
      season: c.season,
      msp_per_quintal: `₹${c.msp_per_quintal}`,
    })),
  });
});

module.exports = router;
