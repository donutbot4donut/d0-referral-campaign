# D0 Referral Campaign - Implementation Plan

## Project Structure

```
d0-referral/
├── backend/
│   ├── src/
│   │   ├── services/
│   │   │   ├── referral-code.service.ts
│   │   │   ├── anti-sybil.service.ts
│   │   │   ├── rewards.service.ts
│   │   │   ├── attribution.service.ts
│   │   │   └── leaderboard.service.ts
│   │   ├── controllers/
│   │   │   ├── referral.controller.ts
│   │   │   ├── onboarding.controller.ts
│   │   │   ├── sybil.controller.ts
│   │   │   └── leaderboard.controller.ts
│   │   ├── models/
│   │   │   ├── referral-code.model.ts
│   │   │   ├── referral.model.ts
│   │   │   ├── anti-sybil-check.model.ts
│   │   │   └── reward.model.ts
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── rate-limit.middleware.ts
│   │   │   └── sybil-check.middleware.ts
│   │   └── utils/
│   │       ├── device-fingerprint.ts
│   │       ├── ip-intelligence.ts
│   │       └── clustering.ts
│   └── migrations/
│       ├── 001_create_referral_tables.sql
│       ├── 002_create_anti_sybil_tables.sql
│       └── 003_create_rewards_tables.sql
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── SignupPage.tsx
│   │   │   ├── OnboardingFlow.tsx
│   │   │   ├── LeaderboardPage.tsx
│   │   │   └── ReferralDashboard.tsx
│   │   ├── components/
│   │   │   ├── ReferralCodeGenerator.tsx
│   │   │   ├── ProgressTracker.tsx
│   │   │   ├── WalletConnector.tsx
│   │   │   ├── SocialConnectors.tsx
│   │   │   └── RewardCard.tsx
│   │   └── hooks/
│   │       ├── useReferral.ts
│   │       ├── useOnboarding.ts
│   │       └── useRewards.ts
│   └── utils/
│       └── fingerprint.ts
├── telegram-bot/
│   ├── src/
│   │   ├── bot.ts
│   │   ├── survey-handler.ts
│   │   ├── honeypot-questions.ts
│   │   └── webhook-client.ts
│   └── config/
│       └── questions.json
└── analytics/
    ├── dashboards/
    │   ├── referral-funnel.json
    │   ├── sybil-detection.json
    │   └── leaderboard-stats.json
    └── queries/
        ├── conversion-rates.sql
        └── quality-score.sql
```

---

## Phase 1: Foundation (Weeks 1-2)

### Week 1: Backend Core

#### Task 1.1: Database Setup ✅
**Owner:** Backend Dev
**Time:** 2 days
- [ ] Set up PostgreSQL database
- [ ] Run migration scripts (referral_codes, referrals, anti_sybil_checks)
- [ ] Create indexes for performance
- [ ] Set up database backup strategy

#### Task 1.2: Referral Code Service ✅
**Owner:** Backend Dev
**Time:** 3 days
- [ ] Implement code generation logic
- [ ] Create API endpoints:
  - `POST /api/referrals/generate`
  - `GET /api/referrals/my-codes`
  - `GET /api/referrals/validate/:code`
- [ ] Add rate limiting (1 code per user)
- [ ] Write unit tests

#### Task 1.3: Signup Flow with Referral Tracking ✅
**Owner:** Backend Dev + Frontend Dev
**Time:** 3 days
- [ ] Modify existing signup endpoint to accept `referralCode`
- [ ] Capture attribution data (device fingerprint, IP, timestamp)
- [ ] Create referral record on successful signup
- [ ] Return signup success + onboarding checklist
- [ ] Frontend: Update signup form to include referral code input

#### Task 1.4: Device Fingerprinting Integration ✅
**Owner:** Frontend Dev
**Time:** 2 days
- [ ] Integrate FingerprintJS library
- [ ] Capture fingerprint on signup page load
- [ ] Send fingerprint to backend with signup request
- [ ] Store fingerprint in anti_sybil_checks table

### Week 2: Onboarding & Anti-Sybil

#### Task 2.1: Wallet Connection Flow ✅
**Owner:** Frontend Dev + Backend Dev
**Time:** 3 days
- [ ] Frontend: Build wallet connector UI (MetaMask, WalletConnect)
- [ ] Backend: Create endpoint `POST /api/onboarding/connect-wallet`
- [ ] Verify wallet signature
- [ ] Update `referrals.wallet_connected_at`
- [ ] Trigger anti-sybil wallet clustering check

#### Task 2.2: Telegram Bot for Survey ✅
**Owner:** Backend Dev
**Time:** 4 days
- [ ] Set up Telegram bot via BotFather
- [ ] Implement survey flow with honeypot questions
- [ ] Create question bank (mix of real + honeypot)
- [ ] Send completion webhook to backend
- [ ] Backend: Create endpoint `POST /api/webhooks/telegram-survey-complete`

#### Task 2.3: Anti-Sybil Detection Engine (Basic) ✅
**Owner:** Backend Dev
**Time:** 5 days
- [ ] Implement IP clustering detection (MaxMind or IPQualityScore)
- [ ] Implement wallet clustering analysis (check for common funding sources)
- [ ] Implement device fingerprint deduplication
- [ ] Create risk scoring algorithm (0-100 scale)
- [ ] Build admin review queue UI (simple table)
- [ ] Write unit tests for detection logic

#### Task 2.4: Social Connection (Twitter/X) ✅
**Owner:** Backend Dev
**Time:** 2 days
- [ ] Set up Twitter OAuth flow
- [ ] Create endpoint `POST /api/onboarding/connect-twitter`
- [ ] Store Twitter handle in referrals table
- [ ] Update onboarding progress

#### Task 2.5: Internal Testing & KOL Preparation ✅
**Owner:** QA + Product
**Time:** 2 days
- [ ] Generate 500 referral codes for team testing
- [ ] Test full onboarding flow
- [ ] Identify and fix bugs
- [ ] Prepare KOL list for Phase 1 distribution
- [ ] Create email templates for KOL outreach

---

## Phase 2: Rewards & Leaderboard (Weeks 3-4)

### Week 3: Rewards System

#### Task 3.1: Rewards Service ✅
**Owner:** Backend Dev
**Time:** 4 days
- [ ] Implement progressive unlock logic
- [ ] Create endpoints:
  - `GET /api/rewards/my-rewards`
  - `POST /api/rewards/claim/:rewardId`
- [ ] Build reward granting logic (XP, card skins, AI credits)
- [ ] Implement reward unlocking triggers:
  - On invitee activation
  - On invitee 7-day retention
- [ ] Write unit tests

#### Task 3.2: XP/Points System ✅
**Owner:** Backend Dev + Frontend Dev
**Time:** 3 days
- [ ] Add `xp` field to users table
- [ ] Create XP earning rules (per activated referral, per retained user)
- [ ] Build XP calculation service
- [ ] Frontend: Display XP on user profile
- [ ] Add XP gain animations

#### Task 3.3: DonutMon Card Skins ✅
**Owner:** Design + Frontend Dev
**Time:** 3 days
- [ ] Design 3-5 exclusive card skins for referrers
- [ ] Implement card skin unlock logic
- [ ] Frontend: Build card skin selector UI
- [ ] Store unlocked skins in user profile

### Week 4: Leaderboard & Analytics

#### Task 4.1: Leaderboard Service ✅
**Owner:** Backend Dev
**Time:** 3 days
- [ ] Implement quality score calculation:
  - Formula: `(activated * 2) + (retained * 5) + (high_value * 10)`
- [ ] Create leaderboard table with rankings
- [ ] Build daily leaderboard update job
- [ ] Create endpoint `GET /api/leaderboard`
- [ ] Add filters: all-time, weekly, monthly

#### Task 4.2: Leaderboard Frontend ✅
**Owner:** Frontend Dev
**Time:** 2 days
- [ ] Design leaderboard page (top 100)
- [ ] Show: rank, username, referrals, quality score
- [ ] Highlight current user's position
- [ ] Add period selector (all-time, week, month)

#### Task 4.3: Referral Dashboard ✅
**Owner:** Frontend Dev
**Time:** 3 days
- [ ] Build referrer's personal dashboard
- [ ] Show:
  - My referral codes
  - Total referrals (with funnel breakdown)
  - Earned rewards
  - My leaderboard rank
- [ ] Add referral invitation sharing (copy link, social share)

#### Task 4.4: Analytics & Reporting ✅
**Owner:** Data Engineer + Backend Dev
**Time:** 3 days
- [ ] Build funnel analytics queries
- [ ] Create admin dashboard for conversion metrics
- [ ] Integrate with PostHog (or existing analytics)
- [ ] Set up automated reports (daily email to team)

#### Task 4.5: Phase 2 Launch ✅
**Owner:** Product + Marketing
**Time:** 2 days
- [ ] Generate 1,500 new codes
- [ ] Announce rewards program to Phase 1 users
- [ ] Launch leaderboard publicly
- [ ] Send onboarding emails to new invitees

---

## Phase 3: FOMO Amplification (Weeks 5-8)

### Week 5-6: USDC Rewards & Social Proof

#### Task 5.1: USDC Reward Distribution ✅
**Owner:** Backend Dev + Smart Contract Dev
**Time:** 5 days
- [ ] Decide: Manual distribution or smart contract?
- [ ] If smart contract:
  - Write reward distribution contract
  - Audit contract
  - Deploy to testnet → mainnet
- [ ] If manual:
  - Create admin UI for USDC payouts
  - Implement approval workflow
- [ ] Test payout flow with team wallets

#### Task 5.2: Top 10 Leaderboard Rewards ✅
**Owner:** Product + Backend Dev
**Time:** 2 days
- [ ] Define USDC reward tiers (e.g., #1: $500, #2: $300, ..., #10: $50)
- [ ] Create weekly reward snapshot job
- [ ] Notify Top 10 winners
- [ ] Distribute USDC rewards

#### Task 5.3: AI Credits Boost ✅
**Owner:** Backend Dev
**Time:** 2 days
- [ ] Increase daily AI credits for referrers
- [ ] Add tier system (e.g., 3+ referrals = +50 credits/day)
- [ ] Display credit boost on dashboard

#### Task 5.4: Social Proof & Badges ✅
**Owner:** Frontend Dev
**Time:** 3 days
- [ ] Add "Top Referrer" badges to user profiles
- [ ] Display total referred users publicly
- [ ] Create social sharing cards ("I referred 50 users!")

### Week 7-8: Final Push & Optimization

#### Task 6.1: Expand to 3,000 Codes ✅
**Owner:** Product
**Time:** 1 day
- [ ] Generate remaining codes
- [ ] Distribute to existing high-quality referrers
- [ ] Announce final wave

#### Task 6.2: Enhanced Anti-Sybil (ML-based) ✅
**Owner:** Data Scientist + Backend Dev
**Time:** 5 days
- [ ] Collect training data from Phase 1-2
- [ ] Train clustering model for wallet/behavior similarity
- [ ] Implement time-to-action anomaly detection
- [ ] Deploy model to production
- [ ] Monitor false positive rate

#### Task 6.3: Retention Campaigns ✅
**Owner:** Marketing + Backend Dev
**Time:** 3 days
- [ ] Set up email drip campaign for 7-day retention
- [ ] Send push notifications for inactive users
- [ ] Create re-engagement offers (e.g., bonus XP)

#### Task 6.4: Final Optimization ✅
**Owner:** Full Team
**Time:** 5 days
- [ ] A/B test onboarding flow improvements
- [ ] Optimize honeypot questions based on detection rate
- [ ] Performance optimization (API response times)
- [ ] Fix bugs and edge cases

---

## Resource Allocation

### Team Requirements

| Role | Phase 1 | Phase 2 | Phase 3 | Total (Person-Days) |
|------|---------|---------|---------|---------------------|
| Backend Dev | 15 days | 10 days | 7 days | 32 days |
| Frontend Dev | 10 days | 8 days | 3 days | 21 days |
| Design | 2 days | 3 days | 1 day | 6 days |
| Data Engineer | 0 days | 3 days | 5 days | 8 days |
| QA | 2 days | 2 days | 3 days | 7 days |
| Product | 2 days | 2 days | 2 days | 6 days |

**Total:** ~80 person-days (~4 months with 2 devs)

### Budget Estimate

| Item | Cost |
|------|------|
| Third-party APIs (FingerprintJS, IP intelligence) | $200/month |
| USDC reward pool (Phases 2-3) | $5,000 (Top 10 rewards) |
| Infrastructure (DB, hosting) | $300/month |
| Telegram bot hosting | $20/month |
| **Total (3 months)** | **~$6,560** |

---

## Risk Mitigation

### Technical Risks
| Risk | Mitigation |
|------|-----------|
| Sybil farmers bypass detection | Start with manual review queue; iterate on detection logic |
| Database performance issues | Implement caching layer; optimize queries; add indexes |
| Third-party API downtime | Fallback to basic checks; queue requests for retry |

### Product Risks
| Risk | Mitigation |
|------|-----------|
| Low activation rate | A/B test onboarding flow; reduce friction |
| Low retention | Implement retention campaigns; add gamification |
| Referrer abuse (spamming) | Enforce account age requirement; quality score weighting |

---

## Success Metrics (End of Phase 3)

| Metric | Target |
|--------|--------|
| Total invite codes distributed | 5,000 |
| Activation rate (wallet + first action) | ≥30% |
| 7-day retention rate | ≥15% |
| User LTV to referral cost ratio | >1.0 |
| Sybil detection rate | <10% |
| Feedback collection rate | ≥90% |

---

## Post-Launch

### Ongoing Maintenance
- Weekly leaderboard rewards distribution
- Monthly anti-sybil model retraining
- Continuous monitoring of funnel metrics
- Bug fixes and performance optimization

### Future Enhancements
- Referral tiers (bronze, silver, gold)
- Team referrals (group rewards)
- Seasonal campaigns
- NFT rewards for top referrers

---

**Document Version:** 1.0  
**Last Updated:** 2026-03-06  
**Owner:** DonutBot (Technical Planning)
