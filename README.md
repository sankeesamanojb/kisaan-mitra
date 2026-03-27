# 🌾 Kisaan Mitra | किसान मित्र
### Full-Stack Farmer Assistance Platform

> **Production-ready web application helping Indian farmers with AI-powered crop recommendations, live market prices, pest detection, weather forecasts, and government scheme information.**

[![CI/CD](https://github.com/yourusername/kisaan-mitra/actions/workflows/ci.yml/badge.svg)](https://github.com/yourusername/kisaan-mitra/actions)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📋 Table of Contents
1. [Architecture Overview](#architecture)
2. [Features](#features)
3. [Tech Stack Comparison](#tech-stack)
4. [Project Structure](#structure)
5. [Quick Start (Local)](#quickstart)
6. [API Reference](#api)
7. [Database Schema](#database)
8. [Deployment (Railway)](#deployment)
9. [CI/CD Pipeline](#cicd)
10. [Troubleshooting](#troubleshooting)

---

## 🏗️ Architecture Overview <a name="architecture"></a>

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (Browser/Mobile)               │
│  HTML5 + CSS3 + Vanilla JS  ·  Mobile-first Responsive  │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTPS (JWT Bearer Token)
┌───────────────────────▼─────────────────────────────────┐
│              Node.js / Express REST API                   │
│  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────┐ │
│  │  Auth   │ │  Crops   │ │  Market  │ │    Pest     │ │
│  │  (JWT)  │ │  Engine  │ │  CRUD    │ │  Detection  │ │
│  └─────────┘ └──────────┘ └──────────┘ └─────────────┘ │
│  ┌─────────┐ ┌──────────┐ ┌──────────────────────────┐  │
│  │ Weather │ │ Schemes  │ │   Swagger / OpenAPI Docs │  │
│  │  (OWM)  │ │ (Static) │ │      /api/docs           │  │
│  └─────────┘ └──────────┘ └──────────────────────────┘  │
└───────┬──────────────────────────────┬───────────────────┘
        │ Sequelize ORM                │ node-fetch
┌───────▼──────────┐         ┌─────────▼────────────┐
│  MySQL Database  │         │  OpenWeatherMap API  │
│  (Railway MySQL) │         │  api.openweathermap  │
└──────────────────┘         └──────────────────────┘
```

---

## ✨ Features <a name="features"></a>

| Feature | Description | Status |
|---------|-------------|--------|
| 🔐 **JWT Auth** | Register/Login with bcrypt password hashing | ✅ Production |
| 🌱 **Crop Advisor** | Rule-based AI for 12+ crops across all seasons | ✅ Production |
| 📊 **Market Prices** | CRUD API for mandi rates with pagination & filters | ✅ Production |
| 🔬 **Pest Detection** | Image upload + AI detection with treatment guide | ✅ Production |
| 🌤️ **Weather** | OpenWeatherMap + farming advisory + 5-day forecast | ✅ Production |
| 🏛️ **Govt. Schemes** | PM-KISAN, PMFBY, KCC, e-NAM + 4 more schemes | ✅ Production |
| 📖 **Swagger Docs** | Full OpenAPI 3.0 documentation at `/api/docs` | ✅ Production |
| 📱 **Mobile-first UI** | Responsive PWA-ready frontend with Hindi support | ✅ Production |
| 🔒 **Security** | Helmet, CORS, rate limiting, input validation | ✅ Production |
| 🧪 **Testing** | Jest + Supertest unit & integration tests | ✅ Production |
| 🚀 **CI/CD** | GitHub Actions → Railway auto-deploy | ✅ Production |

---

## ⚖️ Tech Stack Comparison <a name="tech-stack"></a>

| Aspect | This Project | Alternative |
|--------|-------------|-------------|
| **Runtime** | Node.js 20 (Express) | Java 17 Spring Boot |
| **ORM** | Sequelize 6 | Hibernate / JPA |
| **Database** | MySQL 8.0 | PostgreSQL 15 |
| **Auth** | JWT (jsonwebtoken) | Spring Security |
| **API Docs** | Swagger-jsdoc | Springdoc OpenAPI |
| **File Upload** | Multer | Spring MultipartFile |
| **Testing** | Jest + Supertest | JUnit 5 + MockMvc |
| **Deployment** | Railway (PaaS) | AWS EC2 / Render |
| **Build** | npm ci + node | mvn clean package |
| **Startup Time** | ~1.5s | ~8-15s |
| **Memory** | ~80MB | ~256MB+ |

---

## 📁 Project Structure <a name="structure"></a>

```
kisaan-mitra/
├── .github/
│   └── workflows/
│       └── ci.yml                 # GitHub Actions CI/CD
├── backend/
│   ├── config/
│   │   └── database.js            # Sequelize connection
│   ├── middleware/
│   │   └── auth.js                # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js                # POST /api/auth/register|login
│   │   ├── crops.js               # POST /api/crops/recommend
│   │   ├── market.js              # CRUD /api/market/prices
│   │   ├── pest.js                # POST /api/pest/detect (image upload)
│   │   ├── weather.js             # GET /api/weather?city=
│   │   └── schemes.js             # GET /api/schemes
│   ├── tests/
│   │   └── api.test.js            # Jest integration tests
│   ├── uploads/                   # Image uploads (gitignored)
│   ├── .env.example               # Environment variables template
│   ├── package.json
│   └── server.js                  # Express app entry point
├── database/
│   ├── schema.sql                 # MySQL CREATE TABLE scripts
│   └── seed.sql                   # Sample data INSERT scripts
├── frontend/
│   └── index.html                 # Complete SPA (HTML/CSS/JS)
├── Procfile                       # Railway/Heroku process file
├── railway.json                   # Railway deployment config
└── README.md
```

---

## 🚀 Quick Start (Local) <a name="quickstart"></a>

### Prerequisites
- Node.js 18+ (`node --version`)
- MySQL 8.0 (`mysql --version`)
- Git

### Step 1 — Clone & Install

```bash
git clone https://github.com/yourusername/kisaan-mitra.git
cd kisaan-mitra/backend
npm install
```

### Step 2 — Setup Database

```bash
# Login to MySQL
mysql -u root -p

# Run schema and seed data
mysql -u root -p < ../database/schema.sql
mysql -u root -p kisaan_mitra < ../database/seed.sql
```

### Step 3 — Configure Environment

```bash
cp .env.example .env
# Edit .env with your values:
nano .env
```

Required variables:
```env
DATABASE_URL=mysql://root:yourpassword@localhost:3306/kisaan_mitra
JWT_SECRET=your_random_secret_min_32_characters_long
OPENWEATHER_API_KEY=get_free_key_from_openweathermap.org
PORT=5000
```

### Step 4 — Start Server

```bash
npm run dev    # Development with nodemon (auto-reload)
# OR
npm start      # Production
```

### Step 5 — Open App

- **Frontend:** http://localhost:5000
- **API Docs:** http://localhost:5000/api/docs
- **Health Check:** http://localhost:5000/api/health

### Step 6 — Run Tests

```bash
npm test
# or with coverage:
npm test -- --coverage
```

---

## 📡 API Reference <a name="api"></a>

> Full interactive docs at **`/api/docs`** (Swagger UI)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | ❌ | Register new farmer |
| `POST` | `/api/auth/login` | ❌ | Login, get JWT token |
| `POST` | `/api/crops/recommend` | ✅ JWT | Get crop recommendations |
| `GET`  | `/api/crops/list` | ❌ | All crops in database |
| `GET`  | `/api/market/prices` | ❌ | List prices (filterable) |
| `POST` | `/api/market/prices` | ✅ Admin | Add new price |
| `PUT`  | `/api/market/prices/:id` | ✅ Admin | Update price |
| `DELETE` | `/api/market/prices/:id` | ✅ Admin | Delete price |
| `POST` | `/api/pest/detect` | ✅ JWT | Upload image for detection |
| `GET`  | `/api/pest/list` | ❌ | All known pests/diseases |
| `GET`  | `/api/weather?city=` | ❌ | Weather + forecast |
| `GET`  | `/api/schemes` | ❌ | All government schemes |
| `GET`  | `/api/schemes/:id` | ❌ | Single scheme details |
| `GET`  | `/api/health` | ❌ | Server health check |

### Example: Crop Recommendation

```bash
curl -X POST http://localhost:5000/api/crops/recommend \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "state": "Punjab",
    "soil_type": "loamy",
    "season": "rabi",
    "rainfall": "moderate"
  }'
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "recommendations": [
    {
      "name": "Wheat",
      "hindi_name": "गेहूँ",
      "season": ["rabi"],
      "temperature": "10-25°C",
      "duration": "110-130 days",
      "msp_per_quintal": "₹2275",
      "cultivation_tips": "Sow between Nov 1-15 for best yield...",
      "suitability_score": "High"
    }
  ]
}
```

---

## 🗄️ Database Schema <a name="database"></a>

```sql
-- Core tables (see database/schema.sql for full DDL)

users              -- Farmer accounts (id, name, phone, state, language, role)
market_prices      -- Mandi prices (crop_name, market_name, state, price_per_quintal)
pest_detections    -- Detection history (user_id, image_path, detected_pest, confidence)
crop_recommendations -- Query history (user_id, soil_type, season, state, recommendations)
schemes            -- Dynamic scheme storage (name, benefit, helpline, website)
feedback           -- User ratings and comments
```

---

## ☁️ Deployment (Railway.app) <a name="deployment"></a>

### Prerequisites
```bash
npm install -g @railway/cli
railway login
```

### Step-by-Step Railway Deployment

**1. Push to GitHub**
```bash
git add .
git commit -m "feat: complete kisaan mitra platform"
git push origin main
```

**2. Initialize Railway Project**
```bash
railway init
# Name: kisaan-mitra
# Select: Empty project
```

**3. Add MySQL Database**
```bash
railway add --plugin mysql
# Railway creates MySQL service and sets DATABASE_URL automatically
```

**4. Set Environment Variables**
```bash
railway variables set JWT_SECRET="$(openssl rand -base64 48)"
railway variables set NODE_ENV="production"
railway variables set PORT="5000"
railway variables set OPENWEATHER_API_KEY="your_api_key_here"
railway variables set FRONTEND_URL="https://your-app.railway.app"
railway variables set MAX_FILE_SIZE_MB="5"
# DATABASE_URL is auto-set by Railway MySQL plugin
```

**5. Deploy**
```bash
railway up
# OR connect GitHub repo in Railway Dashboard for auto-deploy on push
```

**6. Seed Production Database**
```bash
# Get database connection string
railway variables get DATABASE_URL

# Connect and run schema + seed
railway run mysql -e "source database/schema.sql"
railway run mysql kisaan_mitra -e "source database/seed.sql"
```

**7. Get Your Public URL**
```bash
railway domain
# Creates: https://kisaan-mitra-production.up.railway.app
```

**8. Verify Deployment**
```bash
curl https://your-app.railway.app/api/health
# Should return: {"status":"healthy","service":"Kisaan Mitra API",...}
```

### Railway Environment Variables Reference

```
DATABASE_URL          → Auto-set by Railway MySQL plugin
                        Format: mysql://user:pass@host:port/db
JWT_SECRET            → Set via: openssl rand -base64 48
NODE_ENV              → production
PORT                  → 5000 (Railway uses $PORT internally)
OPENWEATHER_API_KEY   → From openweathermap.org (free tier: 1000 calls/day)
FRONTEND_URL          → https://your-app.up.railway.app
MAX_FILE_SIZE_MB      → 5
```

---

## 🔄 CI/CD Pipeline <a name="cicd"></a>

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs:

1. **On every push to `main`/`develop`:**
   - Spins up MySQL 8.0 test container
   - Installs Node.js 20 dependencies
   - Runs full Jest test suite with coverage
   - Performs `npm audit` security check

2. **On successful merge to `main`:**
   - Deploys automatically to Railway via `railway up`
   - Requires `RAILWAY_TOKEN` secret in GitHub repo settings

### Adding Railway Token to GitHub
```bash
# Get token from Railway Dashboard → Account Settings → Tokens
# Add to GitHub: Settings → Secrets → Actions → RAILWAY_TOKEN
```

---

## 🩺 Troubleshooting <a name="troubleshooting"></a>

### ❌ `ECONNREFUSED` — Cannot connect to database
```bash
# Check MySQL is running
sudo systemctl status mysql    # Linux
brew services list | grep mysql  # macOS

# Verify connection string
mysql -u root -p -h localhost kisaan_mitra
```

### ❌ `JWT_SECRET is not defined`
```bash
# Ensure .env file exists in backend/ directory
ls -la backend/.env
# Copy example and fill values
cp backend/.env.example backend/.env
```

### ❌ File upload fails (Multer error)
```bash
# Create uploads directory
mkdir -p backend/uploads
chmod 755 backend/uploads
```

### ❌ Railway deployment — `Application failed to respond`
```bash
# Check Railway logs
railway logs

# Common fix: ensure PORT env var is set
railway variables set PORT=5000

# Check Procfile
cat Procfile   # Must be: web: cd backend && npm start
```

### ❌ `SequelizeConnectionError` on Railway
```bash
# Railway MySQL URL format check
# Must start with: mysql://
# Not: mysql2:// (Sequelize handles this internally)
railway variables get DATABASE_URL
```

### ❌ Weather API returns mock data
```bash
# Verify API key is set correctly
echo $OPENWEATHER_API_KEY
# Get free key at: https://openweathermap.org/api
# Note: Free tier allows 1,000 calls/day
```

### ❌ Tests failing: `Cannot find module '../server'`
```bash
cd backend
npm install
npm test
```

---

## 🔐 Security Checklist

- [x] Passwords hashed with bcrypt (12 rounds)
- [x] JWT tokens with expiry (7 days default)
- [x] Helmet.js HTTP security headers
- [x] CORS configured with allowlist
- [x] Rate limiting (100 req/15min per IP)
- [x] Input validation with express-validator
- [x] Global error handler (no stack traces in production)
- [x] File type validation for image uploads
- [x] SQL injection prevention via Sequelize ORM
- [x] Environment variables for all secrets
- [x] No hardcoded credentials anywhere

---

## 🌐 Language Support

| Language | Script | Coverage |
|----------|--------|----------|
| English | Latin | Full UI + API |
| Hindi | देवनागरी | Crop names, scheme names, labels |
| Telugu | తెలుగు | User preference stored |
| Marathi | मराठी | User preference stored |
| Punjabi | ਪੰਜਾਬੀ | User preference stored |

---

## 📞 Support & Resources

| Resource | Link |
|----------|------|
| Kisan Call Centre | 1800-180-1551 (Free) |
| PM-KISAN Portal | https://pmkisan.gov.in |
| PMFBY Portal | https://pmfby.gov.in |
| eNAM Trading | https://enam.gov.in |
| Agmarknet Prices | https://agmarknet.gov.in |
| KVK Locator | https://kvk.icar.gov.in |

---

## 📄 License

MIT License — Free to use, modify, and distribute.

---

*Built with ❤️ for the 700 million Indian farmers who feed the nation.*
