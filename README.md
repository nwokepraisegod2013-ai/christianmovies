# ChristianMovies — Production Platform

> The premier Christian streaming platform for African and global faith content.
> **Stack:** Next.js 14 · NestJS · PostgreSQL · Redis · Flutter · AWS S3 · CloudFront CDN

---

## 📁 Project Structure

```
christianmovies/
├── frontend/          Next.js 14 web app (TypeScript)
├── backend/           NestJS REST API (TypeScript)
├── mobile/            Flutter mobile app (Dart)
├── infrastructure/
│   ├── docker/        Docker Compose + Postgres init
│   ├── nginx/         Nginx reverse proxy config
│   ├── monitoring/    Prometheus + Grafana
│   └── scripts/       Deploy & maintenance scripts
└── .github/
    └── workflows/     CI/CD GitHub Actions
```

---

## 🚀 Quick Start — Local Development

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- Flutter 3.10+
- FFmpeg (for local video processing)

### 1. Clone & Setup Environment

```bash
git clone https://github.com/yourorg/christianmovies.git
cd christianmovies

# Backend env
cp backend/.env.example backend/.env
# Edit backend/.env with your credentials

# Frontend env
cp frontend/.env.example frontend/.env.local
# Edit frontend/.env.local
```

### 2. Start Infrastructure (DB + Redis)

```bash
cd infrastructure/docker
docker compose up -d postgres redis
```

### 3. Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed        # Seeds plans, genres, sample movies
npm run start:dev
# API running at http://localhost:3001
# Swagger docs at http://localhost:3001/docs
```

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Web app at http://localhost:3000
```

### 5. Flutter Mobile

```bash
cd mobile
flutter pub get
flutter run             # iOS/Android simulator
```

---

## 🏗️ Production Deployment

### Infrastructure Requirements
| Component | Recommended | Minimum |
|-----------|------------|---------|
| API server | 4 vCPU, 8GB RAM | 2 vCPU, 4GB RAM |
| Video worker | 8 vCPU, 16GB RAM | 4 vCPU, 8GB RAM |
| PostgreSQL | 4 vCPU, 16GB RAM | 2 vCPU, 4GB RAM |
| Redis | 2 vCPU, 4GB RAM | 1 vCPU, 2GB RAM |

### AWS Services Required
- **S3** — Video storage & HLS segments
- **CloudFront** — CDN for video delivery (signed URLs)
- **EC2 or ECS** — Application hosting
- **RDS PostgreSQL** — Production database (optional, can use Docker)
- **ElastiCache Redis** — Caching & queues (optional)

### Step-by-Step Deployment

```bash
# 1. Set GitHub Secrets:
#    PRODUCTION_HOST, PRODUCTION_USER, PRODUCTION_SSH_KEY
#    NEXT_PUBLIC_API_URL, NEXT_PUBLIC_CDN_URL
#    AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
#    STRIPE_SECRET_KEY, PAYSTACK_SECRET_KEY
#    JWT_SECRET, NEXTAUTH_SECRET

# 2. Push to main branch — CI/CD auto-deploys

# 3. Manual first-time server setup:
ssh user@your-server
mkdir -p /opt/christianmovies
cd /opt/christianmovies
git clone https://github.com/yourorg/christianmovies.git .

# Copy production env files
cp backend/.env.example backend/.env
nano backend/.env   # Fill all production values
cp frontend/.env.example frontend/.env
nano frontend/.env

# Run full stack
docker compose -f infrastructure/docker/docker-compose.yml up -d

# Run migrations
docker compose exec api npx prisma migrate deploy
docker compose exec api npx prisma db seed
```

---

## 🎬 Video Upload Flow

```
1. Admin uploads video via Dashboard → GET /movies/:id/upload (presigned S3 URL)
2. Browser uploads directly to S3 (no server bandwidth used)
3. Admin calls POST /movies/:id/process with the S3 key
4. BullMQ queues the job → VideoProcessingWorker picks it up
5. FFmpeg generates 240p/480p/720p/1080p/4K HLS segments
6. Segments uploaded to S3 under hls/movies/:id/
7. Movie status updated to PUBLISHED
8. CloudFront serves signed HLS manifests to users
```

---

## 💳 Payment Setup

### Paystack (Nigeria)
1. Create account at paystack.com
2. Create subscription plans (monthly/yearly) for each tier
3. Add plan codes to `PAYSTACK_SECRET_KEY` and update Plan records in DB

### Stripe (International)
1. Create products + prices in Stripe Dashboard
2. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`
3. Add Stripe Price IDs to Plan records in DB
4. Configure webhook endpoint: `https://api.christianmovies.com/v1/payments/stripe/webhook`

---

## 📱 Mobile App Release

### Android
```bash
cd mobile
flutter build apk --release --obfuscate --split-debug-info=build/debug-info
flutter build appbundle --release  # For Play Store
```

### iOS
```bash
flutter build ipa --release
# Open Xcode → Product → Archive → Distribute
```

---

## 🔐 Security Checklist

- [x] JWT access tokens (15min expiry) + refresh tokens (30 days)
- [x] Refresh token rotation (invalidate on use)
- [x] Bcrypt password hashing (12 rounds)
- [x] Rate limiting (auth: 10/min, API: 60/min)
- [x] Helmet.js security headers
- [x] CORS whitelist
- [x] CloudFront signed URLs (video DRM layer)
- [x] Input validation with class-validator
- [x] SQL injection protection via Prisma
- [x] HTTPS everywhere (nginx TLS 1.2/1.3)
- [x] HSTS headers
- [x] Session limits (max 5 concurrent devices)
- [ ] Widevine/FairPlay DRM (Phase 2 — requires VdoCipher or BuyDRM)
- [ ] Video watermarking (Phase 2)

---

## 📊 Monitoring

- **Prometheus:** http://metrics-server:9090
- **Grafana:** http://metrics-server:3003 (admin / $GRAFANA_PASSWORD)
- **Sentry:** Configure `SENTRY_DSN` in backend/.env
- **Health Check:** GET https://api.christianmovies.com/v1/health

---

## 🧪 API Documentation

Swagger UI available in development:
- http://localhost:3001/docs

Key endpoints:
```
POST /v1/auth/register         Register new user
POST /v1/auth/login            Login
POST /v1/auth/refresh          Refresh tokens
GET  /v1/movies/featured       Featured movies (hero)
GET  /v1/movies/trending       Trending movies
GET  /v1/movies/browse         Browse with filters
GET  /v1/movies/:slug          Movie detail
GET  /v1/streaming/session/:id Create HLS streaming session
POST /v1/streaming/progress    Save watch progress
GET  /v1/search?q=             Full-text search
GET  /v1/live                  Live streams
GET  /v1/plans                 Subscription plans
POST /v1/payments/paystack/initialize  Start Paystack payment
POST /v1/payments/stripe/checkout     Start Stripe checkout
```

---

## 🌍 African Optimization Features

- **Low-data mode:** HLS adaptive bitrate auto-selects 240p/480p on slow connections
- **Offline downloads:** Encrypted local storage for offline playback
- **Paystack integration:** Native Nigerian payment processing
- **Local content:** African Christian cinema collection with dedicated browse filter
- **Languages:** Subtitles in English, Yoruba, Igbo, Hausa, Swahili (AI-generated, Phase 2)

---

## 📞 Support

- Email: support@christianmovies.com
- Ministry partnerships: partnerships@christianmovies.com
- Content submission: content@christianmovies.com

---

*Built with faith. Powered by technology. Serving the Kingdom.*
