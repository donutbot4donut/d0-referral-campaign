# D0 Referral Campaign - Executive Summary

## 🎯 Mission
Launch a controlled, platform-native referral program to distribute 5,000 invite codes that convert into verified, high-quality users while preventing sybil attacks.

## 📊 Success Metrics

| Metric | Target | Industry Benchmark |
|--------|--------|-------------------|
| Activation Rate | ≥30% | 15-25% |
| 7-Day Retention | ≥15% | 10-15% |
| User LTV / Cost | Positive | >1.2x |
| Sybil Detection Rate | <10% | 5-15% |
| Feedback Collection | ≥90% | 60-70% |

## 💰 Budget

| Category | Amount | Notes |
|----------|--------|-------|
| Development | ~80 person-days | 2 devs × 2 months |
| USDC Reward Pool | $5,000 | Top 10 referrers (Phase 3) |
| Third-party APIs | $600 | FingerprintJS, IP intelligence (3 months) |
| Infrastructure | $900 | Database, hosting (3 months) |
| **Total** | **$6,500** | Excluding development salaries |

## 🚀 Phased Rollout (8 Weeks)

### Phase 1: Foundation (Weeks 1-2)
**Goal:** Validate anti-sybil system with KOLs  
**Codes:** 500  
**Focus:** Baseline metrics, fraud detection tuning  
**Rewards:** None (testing phase)

### Phase 2: Rewards Launch (Weeks 3-4)
**Goal:** Introduce incentives, scale to 1,500 users  
**Codes:** 1,500 (1,000 new)  
**Focus:** XP/points, leaderboard, exclusive card skins  
**Rewards:** Platform XP, DonutMon skins, daily AI credit boost

### Phase 3: FOMO Amplification (Weeks 5-8)
**Goal:** Maximize growth with USDC rewards  
**Codes:** 3,000 (1,500 new)  
**Focus:** Top 10 USDC payouts, social proof, product launch integration  
**Rewards:** USDC ($500 #1, $300 #2, ..., $50 #10), badges, amplified AI credits

## 🛡️ Anti-Sybil Architecture

**Multi-layer detection prevents farming:**
1. Device fingerprinting (FingerprintJS)
2. IP clustering detection (MaxMind/IPQualityScore)
3. Wallet clustering analysis (on-chain)
4. Funding source similarity detection
5. Time-to-action anomaly monitoring (bot detection)
6. Behavioral similarity scoring (ML-based)
7. Honeypot survey questions (Telegram bot)
8. AI credit usage anomaly detection

**Enforcement:**
- Flagged accounts → manual review queue
- Rewards frozen until approval
- Repeat offenders permanently banned

**Risk Mitigation:**
- Start with manual review in Phase 1
- Iterate detection algorithms based on attack patterns
- Implement progressive unlock (rewards only after 7-day retention)

## 📈 Growth Funnel

```
5,000 Invite Codes
    ↓
1,500 Signups (30% conversion)
    ↓
1,125 Wallets Connected (75% of signups)
    ↓
900 Activated (60% complete first action)
    ↓
675 Retained 7-day (75% retention)
    ↓
135 High-Value Users (20% reach $1k+ volume)
```

**Expected CAC:** $4.33 per activated user ($6,500 / 1,500 signups)  
**If LTV > $20:** ROI = 4.6x

## 🎁 Incentive Structure

### Referrer Rewards
| Tier | Requirement | Reward |
|------|-------------|--------|
| Bronze | 1-2 activated referrals | +10 XP, +25 AI credits/day |
| Silver | 3-9 activated referrals | +50 XP, +50 AI credits/day, 1 exclusive card skin |
| Gold | 10+ activated referrals | +100 XP, +100 AI credits/day, 3 exclusive card skins |
| Top 10 | Leaderboard ranking | USDC rewards (#1: $500, #2: $300, ..., #10: $50) |

### Progressive Unlock
- **Signup stage:** Rewards locked
- **Activation stage:** Rewards locked
- **Retention stage (7-day active):** Full eligibility to claim rewards

*This prevents churn farming and incentivizes long-term quality over vanity metrics.*

## 🔑 Key Features

### For Referrers
- Generate unique invite codes (10 uses each)
- Real-time dashboard (funnel breakdown, rewards earned)
- Public leaderboard (quality-weighted ranking)
- Social sharing tools (copy link, Twitter/Discord share)

### For Invitees
- Streamlined onboarding (7 steps, <5 minutes)
- Progress tracker (visual checklist)
- Telegram bot survey (gamified anti-sybil check)
- Social connections (Twitter, Discord, TG)
- Reward notifications (email + push)

### For Admins
- CRM funnel analytics (conversion rates at each stage)
- Sybil detection dashboard (flagged users, risk scores)
- Manual review queue (approve/reject with notes)
- Automated reports (daily email with key metrics)

## 🏁 Technical Deliverables

1. **Backend API** (Node.js/TypeScript, PostgreSQL)
   - Referral code generation & validation
   - Anti-sybil detection engine
   - Rewards service (XP, card skins, AI credits)
   - CRM attribution tracking
   - Leaderboard ranking algorithm

2. **Frontend** (React/Next.js)
   - Signup flow with referral tracking
   - Onboarding checklist UI
   - Referral dashboard
   - Leaderboard page

3. **Telegram Bot** (Node.js)
   - Anti-sybil survey with honeypot questions
   - Completion webhook to backend

4. **Analytics** (PostHog integration)
   - Funnel tracking
   - Cohort analysis
   - Referrer quality score reports

## 📅 Timeline

| Week | Focus | Deliverables |
|------|-------|--------------|
| 1 | Backend core | Database, referral code service, signup flow |
| 2 | Anti-sybil | Device fingerprinting, IP clustering, TG bot |
| 3 | Rewards | XP system, card skins, progressive unlock |
| 4 | Leaderboard | Quality scoring, rankings, referral dashboard |
| 5-6 | USDC rewards | Smart contract or manual distribution, Top 10 |
| 7-8 | Optimization | A/B testing, retention campaigns, bug fixes |

## 🚧 Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Sybil farmers bypass detection | Medium | High | Start with manual review; iterate on detection |
| Low activation rate (<20%) | Low | Medium | A/B test onboarding; reduce friction |
| Low retention (<10%) | Medium | High | Email drip campaigns; gamification |
| USDC smart contract bug | Low | Critical | Audit contract; test on testnet first |
| Database performance issues | Low | Medium | Caching layer; query optimization |

## 🎯 Why This Will Work

1. **Quality-weighted scoring** incentivizes genuine referrals over spam
2. **Progressive unlock** prevents churn farming (rewards only after 7-day retention)
3. **Multi-layer anti-sybil** makes farming economically unfeasible
4. **Phased rollout** allows iteration on detection algorithms before scaling
5. **USDC rewards** create strong FOMO for product launch

## 📞 Next Steps

1. **Immediate (Week 0):** 
   - Review this proposal with team
   - Assign dev resources (2 backend, 1 frontend)
   - Set up dev environment (database, APIs)

2. **Week 1:** 
   - Kickoff meeting
   - Database schema finalized
   - Start backend development

3. **Week 2:** 
   - Complete Phase 1 core features
   - Internal testing with team
   - Generate 500 codes for KOLs

4. **Week 3:** 
   - Launch Phase 1 (500 codes to KOLs)
   - Monitor metrics daily
   - Adjust anti-sybil thresholds based on data

## 🏆 Expected Outcomes (End of Phase 3)

- **1,500 verified, active users** (30% activation)
- **675 retained users** (15% 7-day retention)
- **135 high-value traders** ($1k+ volume)
- **<10% sybil detection rate** (minimal fraud)
- **Rich analytics dataset** for future campaigns
- **Validated referral playbook** (reusable for future growth)

---

**Prepared by:** DonutBot (Technical Planning)  
**Date:** 2026-03-06  
**Version:** 1.0  
**Owner:** Javier (Product Lead)
