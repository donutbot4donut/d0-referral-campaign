# Quick Start Guide

Get the D0 Referral Campaign up and running in development.

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn
- Telegram Bot Token (via @BotFather)
- FingerprintJS API Key (optional for Phase 1)
- IP Intelligence API Key (MaxMind or IPQualityScore)

## 1. Database Setup

### Install PostgreSQL

```bash
# macOS
brew install postgresql
brew services start postgresql

# Ubuntu/Debian
sudo apt install postgresql
sudo systemctl start postgresql
```

### Create Database

```bash
createdb d0_referral_dev
```

### Run Migrations

```bash
cd backend
npm install
npm run migrate
```

Or manually run SQL migrations:

```bash
psql -d d0_referral_dev -f migrations/001_create_referral_tables.sql
psql -d d0_referral_dev -f migrations/002_create_anti_sybil_tables.sql
psql -d d0_referral_dev -f migrations/003_create_rewards_tables.sql
```

## 2. Backend Setup

### Install Dependencies

```bash
cd backend
npm install
```

### Environment Variables

Create `.env` file:

```env
# Database
DATABASE_URL=postgresql://localhost:5432/d0_referral_dev
DB_HOST=localhost
DB_PORT=5432
DB_NAME=d0_referral_dev
DB_USER=postgres
DB_PASSWORD=

# Server
PORT=3000
NODE_ENV=development

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-this

# Anti-Sybil
FINGERPRINT_API_KEY=your-fingerprintjs-api-key
IP_INTELLIGENCE_API_KEY=your-ip-intelligence-api-key

# Telegram Bot
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
TELEGRAM_WEBHOOK_SECRET=random-secret-for-webhooks

# Referral Settings
REFERRAL_CODE_LENGTH=8
REFERRAL_MAX_USES=10
MIN_ACCOUNT_AGE_DAYS=14

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### Start Backend

```bash
npm run dev
```

Backend should now be running on `http://localhost:3000`

### Test Endpoints

```bash
# Health check
curl http://localhost:3000/health

# Generate referral code (requires auth)
curl -X POST http://localhost:3000/api/referrals/generate \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 3. Frontend Setup

### Install Dependencies

```bash
cd frontend
npm install
```

### Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_FINGERPRINT_API_KEY=your-fingerprintjs-api-key
```

### Start Frontend

```bash
npm run dev
```

Frontend should now be running on `http://localhost:3001`

## 4. Telegram Bot Setup

### Create Bot

1. Talk to @BotFather on Telegram
2. Send `/newbot`
3. Follow instructions to create bot
4. Save the bot token

### Configure Bot

```bash
cd telegram-bot
npm install
```

Create `.env`:

```env
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
BACKEND_API_URL=http://localhost:3000
WEBHOOK_SECRET=same-secret-as-backend
```

### Start Bot

```bash
npm run dev
```

Bot should now be listening for commands.

### Test Bot

1. Find your bot on Telegram
2. Send `/start`
3. Bot should respond with welcome message

## 5. Database Seed (Optional)

### Seed Sample Data

```bash
cd backend
npm run seed
```

This will create:
- 5 sample users
- 10 referral codes
- 20 sample referrals (various funnel stages)
- Sample anti-sybil checks
- Sample rewards

## 6. Admin Dashboard (Optional)

### Install Retool or Similar

For quick admin UI, use Retool, Forest Admin, or build a simple React admin panel.

### Connect to Database

Point your admin tool to the PostgreSQL database and create views for:
- Referral codes list
- Flagged users review queue
- Leaderboard rankings
- Analytics dashboard

## 7. Testing the Flow

### Create Test User

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "name": "Test User"
  }'
```

### Generate Referral Code

```bash
# First, login to get JWT token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'

# Use the returned token to generate code
curl -X POST http://localhost:3000/api/referrals/generate \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Test Referral Signup

1. Open `http://localhost:3001/signup?ref=YOUR_CODE`
2. Complete signup flow
3. Check database for new referral record

### Test Anti-Sybil Detection

```bash
curl -X POST http://localhost:3000/api/sybil/analyze \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-id-to-check"
  }'
```

## 8. Development Workflow

### Backend Development

```bash
cd backend
npm run dev        # Start with auto-reload
npm run test       # Run tests
npm run lint       # Lint code
npm run migrate    # Run migrations
npm run rollback   # Rollback last migration
```

### Frontend Development

```bash
cd frontend
npm run dev        # Start with auto-reload
npm run test       # Run tests
npm run lint       # Lint code
npm run build      # Production build
```

### Telegram Bot Development

```bash
cd telegram-bot
npm run dev        # Start with auto-reload
npm run test       # Run tests
```

## 9. Debugging

### Enable Debug Logs

```env
# Backend .env
DEBUG=referral:*,anti-sybil:*
LOG_LEVEL=debug
```

### Check Database

```bash
psql -d d0_referral_dev

# List all referral codes
SELECT * FROM referral_codes;

# Check flagged users
SELECT * FROM anti_sybil_checks WHERE risk_level IN ('high', 'critical');

# View funnel stats
SELECT 
  COUNT(*) as total,
  COUNT(wallet_connected_at) as wallet_connected,
  COUNT(activated_at) as activated,
  COUNT(retained_7day_at) as retained
FROM referrals;
```

### Monitor API Requests

```bash
# Install httpie for easier debugging
brew install httpie

# Pretty-print API responses
http POST localhost:3000/api/auth/login email=test@example.com password=SecurePass123!
```

## 10. Common Issues

### Database Connection Failed

```bash
# Check if PostgreSQL is running
brew services list | grep postgresql

# Restart PostgreSQL
brew services restart postgresql
```

### Port Already in Use

```bash
# Find process using port 3000
lsof -ti:3000

# Kill the process
kill -9 $(lsof -ti:3000)
```

### JWT Token Expired

- Tokens expire after 24 hours (configurable)
- Login again to get a fresh token

### Telegram Bot Not Responding

- Check bot token is correct
- Ensure bot is not paused (@BotFather -> /mybots -> your bot -> Check)
- Verify webhook URL is reachable

## Next Steps

Once you have the basic flow working:

1. Review **[SPEC.md](./SPEC.md)** for full technical details
2. Follow **[IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)** for phase breakdown
3. Implement missing features from Phase 1 checklist
4. Set up monitoring and analytics
5. Prepare for Phase 1 launch (500 codes)

## Need Help?

- Check **[SPEC.md](./SPEC.md)** for architecture details
- Review example services in `examples/` folder
- Ask in DonutTeam Slack

---

**Last Updated:** 2026-03-06  
**Version:** 1.0
