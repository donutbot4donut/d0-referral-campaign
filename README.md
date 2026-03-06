# D0 Referral Campaign

A platform-native referral system designed to distribute 5,000 invite codes with anti-sybil protection, tiered rewards, and full CRM attribution.

## 📋 Documentation

- **[Technical Specification](./SPEC.md)** - Complete system architecture, database schema, and API design
- **[Implementation Plan](./IMPLEMENTATION_PLAN.md)** - Phased rollout, task breakdown, and resource allocation
- **[API Documentation](./API.md)** - Endpoint specifications and examples *(coming soon)*
- **[Deployment Guide](./DEPLOYMENT.md)** - Setup and deployment instructions *(coming soon)*

## 🎯 Objectives

- Distribute 5,000 invite codes across 3 phases (500 → 1,500 → 3,000)
- Achieve ≥30% activation rate (wallet connected + first action)
- Achieve ≥15% 7-day retention rate
- Minimize sybil activity with multi-layer detection
- Ensure full CRM attribution and analytics

## 🏗️ Architecture

### Core Components

1. **Referral Code Management** - Generate and track unique invite codes
2. **User Eligibility Service** - Verify account requirements (age, connections, activity)
3. **Anti-Sybil Detection Engine** - Multi-layer fraud prevention (device fingerprinting, IP clustering, wallet analysis)
4. **Rewards & Incentive Service** - Progressive unlock model with XP, USDC, card skins, AI credits
5. **CRM & Attribution System** - Track funnel stages and analytics

### Tech Stack

- **Backend:** Node.js/TypeScript, Express, PostgreSQL
- **Frontend:** React, TypeScript, TailwindCSS
- **Telegram Bot:** Node.js, node-telegram-bot-api
- **Anti-Sybil:** FingerprintJS, IPQualityScore/MaxMind
- **Analytics:** PostHog (or existing platform)
- **Blockchain:** Smart contract for USDC distribution (TBD)

## 🚀 Phased Rollout

### Phase 1: 500 Codes (Weeks 1-2)
- Controlled test with KOLs
- Validate anti-sybil system
- No rewards yet (focus on baseline metrics)

### Phase 2: 1,500 Codes (Weeks 3-4)
- Introduce XP/points and leaderboard
- Launch exclusive DonutMon card skins
- Expand through existing users

### Phase 3: 3,000 Codes (Weeks 5-8)
- USDC rewards for Top 10 referrers
- AI credits boost
- FOMO amplification for product launch

## 🛡️ Anti-Sybil Architecture

### Detection Layers
- Device fingerprinting
- IP clustering detection
- Wallet clustering analysis
- Funding source similarity detection
- Time-to-action anomaly monitoring
- Behavioral similarity scoring
- Honeypot question validation (via TG bot)
- AI credit usage anomaly detection

### Enforcement
- Flagged accounts → manual review queue
- Rewards frozen until validation
- Permanent ban for repeat offenders

## 📊 Funnel Stages

1. **Referred Signup** - User signs up via referral link
2. **Wallet Connected** - Verified wallet connection
3. **First Action Completed** - Minimum deposit + trade or volume
4. **Activated** - Completed onboarding + passed anti-sybil checks
5. **7-Day Retained** - Active at least once every 7 days
6. **High-Value User** - Trading volume >$1k

## 🎁 Rewards

### Referrer Rewards
- Platform XP/points + Leaderboard ranking
- Exclusive DonutMon card skins
- Increased daily AI credits
- USDC rewards for Top 10

### Progressive Unlock Model
| Stage | Reward Status |
|-------|--------------|
| Signup | Locked |
| Activation | Locked |
| Retention (7-day active) | Full eligibility |

## 📈 Success Metrics

| Metric | Target |
|--------|--------|
| Activation rate | ≥30% |
| 7-day retention rate | ≥15% |
| User LTV / cost ratio | Positive |
| Sybil detection rate | <10% |
| Feedback collection | ≥90% |

## 🔧 Development Setup

*(Coming soon - setup instructions for local development)*

## 📝 API Endpoints

### Referral Management
- `POST /api/referrals/generate` - Generate referral code
- `GET /api/referrals/my-codes` - List my codes
- `GET /api/referrals/validate/:code` - Validate code

### Onboarding
- `POST /api/auth/signup` - Register with referral
- `POST /api/onboarding/connect-wallet` - Connect wallet
- `POST /api/onboarding/connect-twitter` - Connect Twitter
- `POST /api/onboarding/connect-telegram` - Connect Telegram
- `POST /api/onboarding/honeypot-survey` - Complete survey

### Rewards
- `GET /api/rewards/my-rewards` - Get my rewards
- `POST /api/rewards/claim/:rewardId` - Claim reward

### Leaderboard
- `GET /api/leaderboard` - Get rankings

See **[API.md](./API.md)** for full documentation.

## 🗂️ Database Schema

Key tables:
- `referral_codes` - Invite codes (10 uses each)
- `referrals` - Attribution and funnel tracking
- `anti_sybil_checks` - Risk scoring and detection signals
- `rewards` - Reward tracking and unlocking
- `leaderboard` - Referrer rankings and quality scores

See **[SPEC.md](./SPEC.md)** for full schema.

## 📅 Timeline

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| Phase 1 | Weeks 1-2 | Core referral system, anti-sybil, 500 codes |
| Phase 2 | Weeks 3-4 | Rewards, leaderboard, 1,500 codes |
| Phase 3 | Weeks 5-8 | USDC rewards, FOMO, 3,000 codes |

**Total:** ~8 weeks (~80 person-days)

## 🤝 Contributing

This project is part of the DonutTeam ecosystem.

### Team
- **Product Lead:** Javier
- **Engineering:** TBD
- **Design:** TBD
- **Data:** TBD

## 📞 Contact

For questions or support, reach out in the DonutTeam Slack.

---

**Last Updated:** 2026-03-06  
**Status:** Planning Phase  
**Version:** 1.0
