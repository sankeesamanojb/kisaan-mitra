// routes/pest.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authenticateToken } = require('../middleware/auth');

// ─── Multer Storage Configuration ────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_PATH || './uploads');
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `pest-${unique}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Only JPEG, PNG, and WebP images are allowed.'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: (parseInt(process.env.MAX_FILE_SIZE_MB) || 5) * 1024 * 1024 },
});

// ─── Pest / Disease Knowledge Base ───────────────────────────────────────────
// In production, replace this with a trained CNN model (TensorFlow.js or API call)
const PEST_DISEASE_DB = [
  {
    id: 'blast',
    name: 'Rice Blast',
    hindi: 'धान का ब्लास्ट',
    type: 'fungal',
    affected_crops: ['rice', 'paddy'],
    symptoms: 'Diamond-shaped lesions with gray centers on leaves and neck of plant',
    cause: 'Magnaporthe oryzae fungus',
    treatment: [
      'Spray Tricyclazole 75% WP @ 0.6g/L water',
      'Apply Isoprothiolane 40% EC @ 1.5ml/L',
      'Remove infected plant debris',
      'Avoid excess nitrogen fertilization',
    ],
    prevention: 'Use resistant varieties; maintain proper plant spacing',
    severity: 'high',
    image_url: null,
  },
  {
    id: 'boll_weevil',
    name: 'Cotton Bollworm',
    hindi: 'कपास का बॉलवर्म',
    type: 'insect',
    affected_crops: ['cotton'],
    symptoms: 'Holes in bolls, larvae inside, premature boll shedding',
    cause: 'Helicoverpa armigera (American Bollworm)',
    treatment: [
      'Spray Chlorpyrifos 20% EC @ 2.5ml/L',
      'Use Bt (Bacillus thuringiensis) formulations',
      'Install pheromone traps (5 per acre)',
      'Release Chrysoperla carnea as biocontrol',
    ],
    prevention: 'Plant Bt cotton; early sowing; avoid mono-cropping',
    severity: 'high',
    image_url: null,
  },
  {
    id: 'yellow_rust',
    name: 'Wheat Yellow Rust',
    hindi: 'गेहूं का पीला रतुआ',
    type: 'fungal',
    affected_crops: ['wheat'],
    symptoms: 'Yellow to orange pustules in stripes on leaves',
    cause: 'Puccinia striiformis fungus',
    treatment: [
      'Apply Propiconazole 25% EC @ 0.1% solution',
      'Spray Tebuconazole 25.9% EC @ 1ml/L',
      'Use resistant varieties like HD-2967, GW-322',
    ],
    prevention: 'Timely sowing (Nov 10-25); avoid dense planting',
    severity: 'high',
    image_url: null,
  },
  {
    id: 'aphids',
    name: 'Aphid Infestation',
    hindi: 'माहू कीट',
    type: 'insect',
    affected_crops: ['wheat', 'mustard', 'cotton', 'tomato'],
    symptoms: 'Curled yellow leaves, sticky honeydew, sooty mold, stunted growth',
    cause: 'Aphids (Rhopalosiphum padi, Lipaphis erysimi)',
    treatment: [
      'Spray Imidacloprid 17.8% SL @ 0.5ml/L water',
      'Apply Dimethoate 30% EC @ 1.5ml/L',
      'Use neem oil @ 3ml/L as organic option',
    ],
    prevention: 'Monitor fields weekly; conserve natural predators (ladybirds)',
    severity: 'moderate',
    image_url: null,
  },
  {
    id: 'late_blight',
    name: 'Potato Late Blight',
    hindi: 'आलू का अंगमारी',
    type: 'fungal',
    affected_crops: ['potato', 'tomato'],
    symptoms: 'Water-soaked brown lesions on leaves, white mold on underside',
    cause: 'Phytophthora infestans (oomycete)',
    treatment: [
      'Apply Metalaxyl + Mancozeb @ 2.5g/L',
      'Spray Cymoxanil 8% + Mancozeb 64% @ 2g/L',
      'Destroy infected crop debris immediately',
    ],
    prevention: 'Use certified disease-free seed; avoid overhead irrigation',
    severity: 'high',
    image_url: null,
  },
  {
    id: 'leaf_curl',
    name: 'Tomato Leaf Curl Virus',
    hindi: 'टमाटर पत्ती मरोड़',
    type: 'viral',
    affected_crops: ['tomato'],
    symptoms: 'Upward leaf curling, yellowing, stunted plants',
    cause: 'Tomato Leaf Curl Virus (TLCV) transmitted by whitefly',
    treatment: [
      'Remove and destroy infected plants',
      'Control whitefly with Thiamethoxam 25% WG @ 0.3g/L',
      'Yellow sticky traps to monitor whitefly',
    ],
    prevention: 'Use resistant hybrids; reflective mulch to deter whitefly',
    severity: 'moderate',
    image_url: null,
  },
  {
    id: 'stem_borer',
    name: 'Paddy Stem Borer',
    hindi: 'धान का तना छेदक',
    type: 'insect',
    affected_crops: ['rice', 'paddy', 'maize'],
    symptoms: 'Dead heart (vegetative stage), white ear (flowering stage)',
    cause: 'Scirpophaga incertulas (Yellow stem borer)',
    treatment: [
      'Apply Chlorantraniliprole 0.4% GR @ 10kg/acre',
      'Spray Chlorpyrifos 20% EC @ 2ml/L at tillering',
      'Set light traps for adult moths',
    ],
    prevention: 'Clip tip of seedlings before transplanting; synchronize planting',
    severity: 'high',
    image_url: null,
  },
];

// ─── Simple Mock Detection Algorithm ─────────────────────────────────────────
// Returns random entry from DB weighted by "probability"
// Replace with actual ML model call in production
function mockDetectPest(filename, cropType) {
  // Filter by crop if provided
  let candidates = cropType
    ? PEST_DISEASE_DB.filter(p =>
        p.affected_crops.some(c => c.toLowerCase().includes(cropType.toLowerCase()))
      )
    : PEST_DISEASE_DB;

  if (candidates.length === 0) candidates = PEST_DISEASE_DB;

  // Simulate confidence scores
  const detected = candidates[Math.floor(Math.random() * candidates.length)];
  const confidence = Math.floor(Math.random() * 30) + 65; // 65-95%

  return { detected, confidence };
}

/**
 * @swagger
 * /api/pest/detect:
 *   post:
 *     summary: Upload crop image for pest/disease detection
 *     tags: [Pest Detection]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [image]
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               crop_type:
 *                 type: string
 *                 example: "wheat"
 *     responses:
 *       200:
 *         description: Detection result with treatment recommendations
 */
router.post('/detect', authenticateToken, upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Image file is required.' });
  }

  const { crop_type } = req.body;
  const { detected, confidence } = mockDetectPest(req.file.filename, crop_type);

  res.json({
    success: true,
    analysis: {
      uploaded_file: req.file.originalname,
      file_size: `${(req.file.size / 1024).toFixed(1)} KB`,
      crop_type_provided: crop_type || 'Not specified',
      detection_engine: 'KisaanAI v1.0 (Rule-based)',
      confidence_percentage: confidence,
      detected_issue: {
        id: detected.id,
        name: detected.name,
        hindi_name: detected.hindi,
        type: detected.type,
        severity: detected.severity,
        affected_crops: detected.affected_crops,
        symptoms: detected.symptoms,
        cause: detected.cause,
      },
      recommendations: {
        immediate_treatment: detected.treatment,
        preventive_measures: detected.prevention,
        consult_expert: confidence < 75,
      },
    },
    disclaimer: 'This is an AI-assisted detection. For confirmation, consult your local Krishi Vigyan Kendra (KVK).',
    kvk_helpline: '1800-180-1551',
  });
});

/**
 * @swagger
 * /api/pest/list:
 *   get:
 *     summary: Get all known pests and diseases
 *     tags: [Pest Detection]
 */
router.get('/list', (req, res) => {
  const { crop } = req.query;
  let list = PEST_DISEASE_DB;
  if (crop) {
    list = PEST_DISEASE_DB.filter(p =>
      p.affected_crops.some(c => c.toLowerCase().includes(crop.toLowerCase()))
    );
  }
  res.json({ success: true, count: list.length, pests: list });
});

module.exports = router;
