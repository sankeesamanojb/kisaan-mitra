// routes/schemes.js
const express = require('express');
const router = express.Router();

// ─── Government Schemes Database ─────────────────────────────────────────────
// Updated as of 2024 – verify at https://agricoop.nic.in for latest info
const GOVT_SCHEMES = [
  {
    id: 1,
    name: 'PM-KISAN',
    full_name: 'Pradhan Mantri Kisan Samman Nidhi',
    hindi_name: 'प्रधानमंत्री किसान सम्मान निधि',
    category: 'income_support',
    benefit: '₹6,000 per year (in 3 installments of ₹2,000)',
    beneficiary: 'Small and marginal farmers with landholding up to 2 hectares',
    documents: ['Aadhaar Card', 'Land Records/Khasra', 'Bank Account Details'],
    how_to_apply: 'Apply online at pmkisan.gov.in or through Common Service Centers (CSC)',
    website: 'https://pmkisan.gov.in',
    helpline: '155261 / 011-24300606',
    launched: '2019-02-01',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    status: 'active',
    tags: ['income', 'financial support', 'direct benefit transfer'],
  },
  {
    id: 2,
    name: 'PMFBY',
    full_name: 'Pradhan Mantri Fasal Bima Yojana',
    hindi_name: 'प्रधानमंत्री फसल बीमा योजना',
    category: 'crop_insurance',
    benefit: 'Crop insurance at subsidized premium (2% for Kharif, 1.5% for Rabi, 5% for horticulture)',
    beneficiary: 'All farmers growing notified crops in notified areas',
    documents: ['Aadhaar', 'Land ownership documents', 'Bank passbook', 'Sown certificate'],
    how_to_apply: 'Through bank/PACS, insurance company offices, or CSC portal',
    website: 'https://pmfby.gov.in',
    helpline: '14447 / 1800-200-7710',
    launched: '2016-01-18',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    status: 'active',
    tags: ['insurance', 'crop protection', 'kharif', 'rabi'],
  },
  {
    id: 3,
    name: 'KCC',
    full_name: 'Kisan Credit Card',
    hindi_name: 'किसान क्रेडिट कार्ड',
    category: 'credit',
    benefit: 'Revolving credit up to ₹3 lakh at 4% interest p.a. (7% - 3% subsidy)',
    beneficiary: 'All farmers, sharecroppers, tenant farmers, SHGs',
    documents: ['Aadhaar', 'Land records', 'Passport photo', 'Bank account'],
    how_to_apply: 'Apply at any nationalized bank, RRB, or cooperative bank branch',
    website: 'https://www.nabard.org/content1.aspx?id=595',
    helpline: '1800-180-1111 (NABARD)',
    launched: '1998-08-01',
    ministry: 'Ministry of Finance / NABARD',
    status: 'active',
    tags: ['loan', 'credit', 'interest subvention', 'short term'],
  },
  {
    id: 4,
    name: 'e-NAM',
    full_name: 'National Agriculture Market',
    hindi_name: 'राष्ट्रीय कृषि बाजार',
    category: 'market_access',
    benefit: 'Online trading platform connecting farmers with 1000+ mandis. Better price discovery.',
    beneficiary: 'All farmers with produce to sell',
    documents: ['Aadhaar', 'Bank account for payment'],
    how_to_apply: 'Register at enam.gov.in or through local APMC/mandi office',
    website: 'https://enam.gov.in',
    helpline: '1800-270-0224',
    launched: '2016-04-14',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    status: 'active',
    tags: ['market', 'mandi', 'price', 'selling', 'online trading'],
  },
  {
    id: 5,
    name: 'PMKSY',
    full_name: 'Pradhan Mantri Krishi Sinchayee Yojana',
    hindi_name: 'प्रधानमंत्री कृषि सिंचाई योजना',
    category: 'irrigation',
    benefit: 'Subsidy up to 90% for drip/sprinkler irrigation installation. "More Crop Per Drop"',
    beneficiary: 'Individual farmers, SHGs, cooperatives, water user associations',
    documents: ['Land records', 'Aadhaar', 'Bank details', 'Farm plan'],
    how_to_apply: 'Apply through district agriculture department or online portal',
    website: 'https://pmksy.gov.in',
    helpline: '1800-180-1551',
    launched: '2015-07-01',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    status: 'active',
    tags: ['irrigation', 'water', 'drip', 'sprinkler', 'infrastructure'],
  },
  {
    id: 6,
    name: 'PKVY',
    full_name: 'Paramparagat Krishi Vikas Yojana',
    hindi_name: 'परम्परागत कृषि विकास योजना',
    category: 'organic_farming',
    benefit: '₹50,000 per hectare over 3 years for organic farming transition and certification',
    beneficiary: 'Farmers adopting organic farming practices',
    documents: ['Aadhaar', 'Land documents', 'Group formation certificate'],
    how_to_apply: 'Form group of 50 farmers (cluster of 50 acres) and apply through state agriculture dept',
    website: 'https://pgsindia-ncof.gov.in',
    helpline: '1800-180-1551',
    launched: '2015-04-01',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    status: 'active',
    tags: ['organic', 'natural farming', 'certification', 'cluster'],
  },
  {
    id: 7,
    name: 'Kisan Helpline',
    full_name: 'Kisan Call Centre (KCC)',
    hindi_name: 'किसान कॉल सेंटर',
    category: 'advisory',
    benefit: 'Free expert advisory services on farming, weather, pest management in local language',
    beneficiary: 'All farmers across India',
    documents: ['None required'],
    how_to_apply: 'Simply call the toll-free number',
    website: 'https://dacfw.nic.in/kcc',
    helpline: '1800-180-1551 (Toll Free)',
    launched: '2004-01-21',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    status: 'active',
    tags: ['helpline', 'advisory', 'free', 'expert', 'multilingual'],
  },
  {
    id: 8,
    name: 'SMAM',
    full_name: 'Sub-Mission on Agricultural Mechanization',
    hindi_name: 'कृषि यंत्रीकरण उप-मिशन',
    category: 'mechanization',
    benefit: 'Subsidy of 40-50% (SC/ST/Women farmers get 50%) on farm machinery purchase',
    beneficiary: 'Individual farmers; custom hiring centres; FPOs',
    documents: ['Aadhaar', 'Land records', 'Caste certificate (if applicable)', 'Bank details'],
    how_to_apply: 'Apply online at agrimachinery.nic.in or state agriculture portal',
    website: 'https://agrimachinery.nic.in',
    helpline: '1800-180-1551',
    launched: '2014-04-01',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    status: 'active',
    tags: ['tractor', 'machinery', 'equipment', 'subsidy', 'mechanization'],
  },
];

/**
 * @swagger
 * /api/schemes:
 *   get:
 *     summary: Get all government schemes for farmers
 *     tags: [Schemes]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [income_support, crop_insurance, credit, market_access, irrigation, organic_farming, advisory, mechanization]
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of government schemes
 */
router.get('/', (req, res) => {
  const { category, search } = req.query;
  let schemes = GOVT_SCHEMES;

  if (category) {
    schemes = schemes.filter(s => s.category === category);
  }

  if (search) {
    const q = search.toLowerCase();
    schemes = schemes.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.full_name.toLowerCase().includes(q) ||
      s.tags.some(t => t.includes(q))
    );
  }

  res.json({
    success: true,
    count: schemes.length,
    categories: [...new Set(GOVT_SCHEMES.map(s => s.category))],
    schemes,
    last_updated: '2024-01-01',
    disclaimer: 'Information is indicative. Visit official websites for latest details.',
  });
});

/**
 * @swagger
 * /api/schemes/{id}:
 *   get:
 *     summary: Get details of a specific scheme
 *     tags: [Schemes]
 */
router.get('/:id', (req, res) => {
  const scheme = GOVT_SCHEMES.find(s => s.id === parseInt(req.params.id));
  if (!scheme) return res.status(404).json({ success: false, message: 'Scheme not found.' });
  res.json({ success: true, scheme });
});

module.exports = router;
