// tests/api.test.js
const request = require('supertest');
const app = require('../server');

// ─── Auth Tests ───────────────────────────────────────────────────────────────
describe('POST /api/auth/register', () => {
  it('should return 400 if required fields are missing', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test Farmer' }); // Missing phone and password
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should return 400 for invalid phone number', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', phone: '12345', password: 'pass123' });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toBeDefined();
  });
});

describe('POST /api/auth/login', () => {
  it('should return 400 if phone is missing', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ password: 'somepassword' });
    expect(res.statusCode).toBe(400);
  });
});

// ─── Crop Recommendation Tests ────────────────────────────────────────────────
describe('POST /api/crops/recommend', () => {
  it('should return 401 without auth token', async () => {
    const res = await request(app)
      .post('/api/crops/recommend')
      .send({ soil_type: 'loamy', season: 'kharif', state: 'Punjab' });
    expect(res.statusCode).toBe(401);
  });
});

describe('GET /api/crops/list', () => {
  it('should return crops list publicly', async () => {
    const res = await request(app).get('/api/crops/list');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.crops).toBeInstanceOf(Array);
    expect(res.body.crops.length).toBeGreaterThan(0);
  });
});

// ─── Weather Tests ────────────────────────────────────────────────────────────
describe('GET /api/weather', () => {
  it('should return 400 if city is missing', async () => {
    const res = await request(app).get('/api/weather');
    expect(res.statusCode).toBe(400);
  });

  it('should return weather data for valid city (mock)', async () => {
    const res = await request(app).get('/api/weather?city=Ludhiana');
    expect(res.statusCode).toBe(200);
    // Either live data or mock data should return success
    expect(res.body).toBeDefined();
  });
});

// ─── Schemes Tests ────────────────────────────────────────────────────────────
describe('GET /api/schemes', () => {
  it('should return list of government schemes', async () => {
    const res = await request(app).get('/api/schemes');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.schemes).toBeInstanceOf(Array);
    expect(res.body.schemes.length).toBeGreaterThan(0);
  });

  it('should filter schemes by category', async () => {
    const res = await request(app).get('/api/schemes?category=crop_insurance');
    expect(res.statusCode).toBe(200);
    expect(res.body.schemes.every(s => s.category === 'crop_insurance')).toBe(true);
  });

  it('should return 404 for non-existent scheme', async () => {
    const res = await request(app).get('/api/schemes/9999');
    expect(res.statusCode).toBe(404);
  });
});

// ─── Market Tests ─────────────────────────────────────────────────────────────
describe('GET /api/market/prices', () => {
  it('should return paginated market prices', async () => {
    const res = await request(app).get('/api/market/prices');
    expect(res.statusCode).toBe(200);
  });

  it('should return 401 for POST without admin token', async () => {
    const res = await request(app)
      .post('/api/market/prices')
      .send({ crop_name: 'Wheat', market_name: 'Khanna', state: 'Punjab', price_per_quintal: 2200 });
    expect(res.statusCode).toBe(401);
  });
});

// ─── Health Check Test ────────────────────────────────────────────────────────
describe('GET /api/health', () => {
  it('should return healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.service).toBe('Kisaan Mitra API');
  });
});
