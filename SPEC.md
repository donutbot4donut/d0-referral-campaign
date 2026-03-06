# D0 Referral Campaign - Technical Specification

## Overview
Platform-native referral campaign designed to distribute 5,000 invite codes across 3 phases while minimizing sybil activity and ensuring full CRM attribution.

## Core Objectives
- ≥30% activation rate (wallet connected + first meaningful action)
- ≥15% 7-day retention rate
- Positive User LTV to referral cost ratio
- 90% of active users give feedback for future features or fixes

---

## 1. System Architecture

### 1.1 Core Components

#### Referral Code Management Service
- Generate unique referral codes (10 uses per user)
- Track code usage and remaining uses
- Prevent regeneration if invitee doesn't meet minimum requirements
- URL structure: `donutbowser.ai/signup?ref=USER123`

#### User Eligibility Service
- Check account age (≥14 days)
- Verify wallet connection
- Verify X/Twitter connection
- Verify Telegram connection
- Track onboarding completion
- Monitor meaningful actions (trades, volume)
- Track 7-day balance maintenance
- Validate honey pot test results

#### Anti-Sybil Detection Engine
**Detection Layers:**
- Device fingerprinting (FingerprintJS or similar)
- IP clustering detection
- Wallet clustering analysis
- Funding source similarity detection
- Time-to-action anomaly monitoring
- Behavioral similarity scoring
- Honeypot question validation
- AI credit usage anomaly detection

**Enforcement:**
- Flag suspicious accounts for review
- Freeze rewards pending validation
- Permanent ban for repeat offenders

#### Rewards & Incentive Service
**Referrer Rewards:**
- Platform XP/points
- Leaderboard ranking
- Exclusive DonutMon card skins
- Increased daily AI credits
- USDC rewards for Top 10

**Progressive Unlock:**
- Signup stage: Rewards locked
- Activation stage: Rewards locked
- Retention stage (7-day active): Full eligibility

#### CRM & Attribution System
**Funnel Tracking:**
1. Referred Signup
2. Wallet Connected
3. First Action Completed
4. Activated
5. 7-Day Retained
6. High-Value User (>1k volume)

**Analytics Dashboard:**
- Invite-to-activation conversion rate
- Activation-to-retention conversion rate
- Revenue per referred user
- User LTV
- Quality-weighted referrer ranking
- Sybil detection rate

---

## 2. Database Schema

### `referral_codes`
```sql
CREATE TABLE referral_codes (
  id UUID PRIMARY KEY,
  code VARCHAR(20) UNIQUE NOT NULL,
  referrer_user_id UUID NOT NULL REFERENCES users(id),
  max_uses INT DEFAULT 10,
  current_uses INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE,
  INDEX idx_code (code),
  INDEX idx_referrer (referrer_user_id)
);
```

### `referrals`
```sql
CREATE TABLE referrals (
  id UUID PRIMARY KEY,
  referral_code_id UUID REFERENCES referral_codes(id),
  referrer_user_id UUID REFERENCES users(id),
  invitee_user_id UUID REFERENCES users(id),
  
  -- Attribution data
  signup_timestamp TIMESTAMP,
  wallet_address VARCHAR(64),
  device_fingerprint_id VARCHAR(128),
  ip_address INET,
  ip_metadata JSONB,
  twitter_link VARCHAR(255),
  discord_handle VARCHAR(100),
  telegram_handle VARCHAR(100),
  
  -- Funnel stages
  wallet_connected_at TIMESTAMP,
  first_action_at TIMESTAMP,
  activated_at TIMESTAMP,
  retained_7day_at TIMESTAMP,
  high_value_at TIMESTAMP,
  
  -- Status
  status VARCHAR(20) DEFAULT 'pending', -- pending, active, flagged, banned
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_referrer (referrer_user_id),
  INDEX idx_invitee (invitee_user_id),
  INDEX idx_status (status)
);
```

### `anti_sybil_checks`
```sql
CREATE TABLE anti_sybil_checks (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  
  -- Detection signals
  device_fingerprint VARCHAR(128),
  ip_cluster_id VARCHAR(64),
  wallet_cluster_id VARCHAR(64),
  funding_source_hash VARCHAR(64),
  time_to_action_score FLOAT,
  behavioral_similarity_score FLOAT,
  honeypot_passed BOOLEAN,
  ai_credit_anomaly_score FLOAT,
  
  -- Risk assessment
  risk_score FLOAT,
  risk_level VARCHAR(20), -- low, medium, high, critical
  flagged_reasons JSONB,
  
  -- Resolution
  reviewed BOOLEAN DEFAULT FALSE,
  review_decision VARCHAR(20), -- approved, rejected, pending
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user (user_id),
  INDEX idx_risk_level (risk_level),
  INDEX idx_reviewed (reviewed)
);
```

### `rewards`
```sql
CREATE TABLE rewards (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  referral_id UUID REFERENCES referrals(id),
  
  reward_type VARCHAR(50), -- xp, card_skin, ai_credits, usdc
  reward_value JSONB,
  
  unlock_stage VARCHAR(20), -- signup, activation, retention
  status VARCHAR(20) DEFAULT 'locked', -- locked, unlocked, claimed
  
  unlocked_at TIMESTAMP,
  claimed_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user (user_id),
  INDEX idx_status (status)
);
```

### `leaderboard`
```sql
CREATE TABLE leaderboard (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  
  -- Metrics
  total_referrals INT DEFAULT 0,
  activated_referrals INT DEFAULT 0,
  retained_referrals INT DEFAULT 0,
  high_value_referrals INT DEFAULT 0,
  
  -- Quality score
  quality_score FLOAT,
  rank INT,
  
  -- Rewards
  total_xp INT DEFAULT 0,
  total_usdc DECIMAL(10,2) DEFAULT 0,
  
  last_updated TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_rank (rank),
  INDEX idx_quality_score (quality_score DESC)
);
```

---

## 3. API Endpoints

### Referral Code Management

#### `POST /api/referrals/generate`
Generate a new referral code for the current user
- **Auth:** Required
- **Eligibility Check:** Account age ≥14 days, verified connections
- **Returns:** `{ code, maxUses, currentUses, url }`

#### `GET /api/referrals/my-codes`
List all referral codes for current user
- **Returns:** Array of codes with usage stats

### Signup & Onboarding

#### `POST /api/auth/signup`
Register new user via referral link
- **Body:** `{ email, password, referralCode, deviceFingerprint, ipData }`
- **Flow:**
  1. Validate referral code
  2. Create user account
  3. Record attribution data
  4. Trigger anti-sybil checks
  5. Return signup token

#### `POST /api/onboarding/connect-wallet`
Connect and verify wallet
- **Body:** `{ walletAddress, signature }`
- **Updates:** referrals.wallet_connected_at

#### `POST /api/onboarding/connect-twitter`
Connect X/Twitter account
- **OAuth Flow**
- **Updates:** referrals.twitter_link

#### `POST /api/onboarding/connect-telegram`
Connect Telegram account
- **Bot Integration**
- **Updates:** referrals.telegram_handle

#### `POST /api/onboarding/honeypot-survey`
Complete anti-sybil survey through TG bot
- **Body:** `{ answers }`
- **Validation:** Check for honeypot failures
- **Updates:** anti_sybil_checks.honeypot_passed

### Anti-Sybil

#### `POST /api/sybil/analyze`
Run sybil detection on a user
- **Triggers:** Signup, first deposit, suspicious activity
- **Returns:** `{ riskScore, riskLevel, flaggedReasons }`

#### `GET /api/admin/flagged-users`
List users flagged for sybil review
- **Auth:** Admin only
- **Filters:** riskLevel, reviewStatus

#### `POST /api/admin/review-user/:userId`
Manual review decision
- **Body:** `{ decision: 'approved' | 'rejected', notes }`

### Rewards & Leaderboard

#### `GET /api/rewards/my-rewards`
Get current user's rewards
- **Returns:** Array of rewards with status

#### `POST /api/rewards/claim/:rewardId`
Claim an unlocked reward

#### `GET /api/leaderboard`
Get referral leaderboard
- **Params:** `{ limit, offset, period }`
- **Returns:** Top referrers by quality score

### Analytics

#### `GET /api/analytics/funnel`
Get referral funnel metrics
- **Auth:** Admin only
- **Returns:** Conversion rates at each stage

#### `GET /api/analytics/referrer/:userId`
Get detailed stats for a specific referrer
- **Returns:** Conversion metrics, reward earnings

---

## 4. Invitee Onboarding Flow

### Frontend UX Flow

1. **Landing Page** (`/signup?ref=USER123`)
   - Show referrer's name/avatar (if public)
   - Highlight benefits: "Join via invite from @referrer"
   - Signup form

2. **Account Creation**
   - Email + password
   - Capture device fingerprint (client-side)
   - Submit with referral code

3. **Wallet Connection**
   - Connect wallet (MetaMask, WalletConnect, etc.)
   - Sign verification message
   - Progress: Step 1/6 completed

4. **Anti-Sybil Survey (TG Bot)**
   - Redirect to Telegram bot
   - Complete survey with honeypot questions
   - Bot validates and marks completion

5. **Social Connections**
   - Connect Twitter/X (OAuth)
   - Connect Discord (optional)
   - Progress: Step 3/6 completed

6. **Initial Deposit**
   - Minimum: $10-50
   - Show deposit address
   - Wait for confirmation

7. **First Meaningful Action**
   - Execute first trade
   - Or: Deposit reaches $Y volume threshold
   - Progress: Activation complete!

8. **Retention Window**
   - Maintain activity over 7 days
   - Daily reminder emails/notifications
   - Unlock rewards after 7-day retention

---

## 5. Phased Rollout Plan

### Phase 1: 500 Codes (Controlled Test)
**Timeline:** Weeks 1-2
**Goals:**
- Validate anti-sybil system
- Measure baseline activation metrics
- KOL first push

**Features:**
- Basic referral code generation
- Attribution tracking
- Sybil detection (no rewards yet)

**Success Metrics:**
- <5% sybil detection rate
- ≥20% activation rate

### Phase 2: 1,500 Codes
**Timeline:** Weeks 3-4
**Goals:**
- Introduce rewards system
- Launch leaderboard
- Expand to 1,500 users through first 500 users

**New Features:**
- XP/points system
- Leaderboard (public)
- Exclusive DonutMon card skins

**Success Metrics:**
- ≥25% activation rate
- ≥10% 7-day retention

### Phase 3: 3,000 Codes
**Timeline:** Weeks 5-8
**Goals:**
- Amplify rewards for FOMO
- Expand to 3,000 users
- Integrate with product launch

**New Features:**
- USDC rewards for Top 10
- Increased AI credits
- Social proof badges

**Success Metrics:**
- ≥30% activation rate
- ≥15% 7-day retention
- Positive User LTV to cost ratio

---

## 6. Technical Integration Points

### Existing Systems

1. **User Authentication**
   - Integrate with existing auth system
   - Add referral_code field to signup

2. **Wallet Service**
   - Use existing wallet connection flow
   - Add callback to update referrals.wallet_connected_at

3. **Trading Engine**
   - Hook into trade execution
   - Track first meaningful action

4. **Notification Service**
   - Email templates for each funnel stage
   - Push notifications for retention

5. **Analytics Platform**
   - Send events to existing analytics (PostHog?)
   - Custom referral funnel dashboard

### New Services Needed

1. **Anti-Sybil Engine**
   - Device fingerprinting library (FingerprintJS)
   - IP intelligence API (IPQualityScore, MaxMind)
   - Custom clustering algorithms
   - Honeypot question bank

2. **Telegram Bot**
   - Handle onboarding survey
   - Validate honeypot answers
   - Send completion webhook to backend

3. **Rewards Service**
   - Track reward eligibility
   - Handle unlocking logic
   - Distribute USDC (smart contract or manual)

---

## 7. Security Considerations

### Rate Limiting
- Referral code generation: 1 per user per campaign
- Signup attempts: 5 per IP per hour
- Wallet connections: 3 per device per day

### Data Privacy
- GDPR compliance for EU users
- Anonymize IP addresses in analytics
- Allow users to request data deletion

### Fraud Prevention
- Blacklist known sybil wallet addresses
- Monitor for coordinated attack patterns
- Implement manual review queue for high-risk cases

---

## 8. Monitoring & Alerts

### Key Metrics Dashboard
- Real-time referral signup rate
- Funnel conversion rates
- Sybil detection rate
- Reward claim rate
- Top referrers

### Alerts
- Spike in signup rate (potential bot attack)
- High sybil detection rate in cohort
- Drop in activation rate
- Unusual wallet clustering patterns

---

## 9. Next Steps

### Immediate Actions
1. Set up database schema
2. Implement referral code generation API
3. Build signup flow with referral tracking
4. Integrate device fingerprinting
5. Create Telegram bot for survey

### Phase 1 Preparation (Week 1)
- Deploy basic referral system
- Test with internal team
- Generate first 500 codes for KOLs
- Set up monitoring dashboard

### Phase 2 Preparation (Week 3)
- Build rewards service
- Implement leaderboard
- Design DonutMon card skins
- Launch public campaign

---

## 10. Open Questions

1. **Honeypot Questions:** What specific questions should the TG bot ask?
2. **Minimum Deposit Amount:** $10, $25, or $50?
3. **Meaningful Action Definition:** First trade? Minimum volume ($100, $500)?
4. **USDC Reward Pool:** Total budget for Top 10 rewards?
5. **Wallet Verification:** On-chain proof or signature-based?
6. **Integration with D0 Project:** Is this part of D0 or separate platform?

---

**Document Version:** 1.0  
**Last Updated:** 2026-03-06  
**Owner:** Javier (Product)
