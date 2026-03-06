-- Migration: Create referral system tables
-- Version: 001
-- Date: 2026-03-06

BEGIN;

-- ============================================================================
-- REFERRAL CODES TABLE
-- ============================================================================
CREATE TABLE referral_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(20) UNIQUE NOT NULL,
  referrer_user_id UUID NOT NULL, -- Foreign key to users table
  max_uses INT DEFAULT 10 NOT NULL,
  current_uses INT DEFAULT 0 NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  deactivation_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  
  CONSTRAINT check_uses CHECK (current_uses <= max_uses)
);

-- Indexes for performance
CREATE INDEX idx_referral_codes_code ON referral_codes(code);
CREATE INDEX idx_referral_codes_referrer ON referral_codes(referrer_user_id);
CREATE INDEX idx_referral_codes_active ON referral_codes(is_active) WHERE is_active = TRUE;

-- ============================================================================
-- REFERRALS TABLE
-- ============================================================================
CREATE TABLE referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code_id UUID NOT NULL REFERENCES referral_codes(id) ON DELETE CASCADE,
  referrer_user_id UUID NOT NULL, -- Denormalized for quick queries
  invitee_user_id UUID NOT NULL,  -- Foreign key to users table
  
  -- Attribution data
  signup_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  wallet_address VARCHAR(64),
  device_fingerprint_id VARCHAR(128),
  ip_address INET,
  ip_metadata JSONB,
  twitter_link VARCHAR(255),
  discord_handle VARCHAR(100),
  telegram_handle VARCHAR(100),
  
  -- Funnel stages (timestamps track progression)
  wallet_connected_at TIMESTAMP WITH TIME ZONE,
  first_action_at TIMESTAMP WITH TIME ZONE,
  activated_at TIMESTAMP WITH TIME ZONE,
  retained_7day_at TIMESTAMP WITH TIME ZONE,
  high_value_at TIMESTAMP WITH TIME ZONE,
  
  -- Status tracking
  status VARCHAR(20) DEFAULT 'pending' NOT NULL,
  -- Status values: pending, active, flagged, banned
  flagged_reasons JSONB,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  
  CONSTRAINT check_status CHECK (status IN ('pending', 'active', 'flagged', 'banned'))
);

-- Indexes for performance
CREATE INDEX idx_referrals_referrer ON referrals(referrer_user_id);
CREATE INDEX idx_referrals_invitee ON referrals(invitee_user_id);
CREATE INDEX idx_referrals_status ON referrals(status);
CREATE INDEX idx_referrals_code ON referrals(referral_code_id);
CREATE INDEX idx_referrals_created ON referrals(created_at DESC);

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for referral_codes
CREATE TRIGGER update_referral_codes_updated_at 
  BEFORE UPDATE ON referral_codes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger for referrals
CREATE TRIGGER update_referrals_updated_at 
  BEFORE UPDATE ON referrals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VIEWS FOR ANALYTICS
-- ============================================================================

-- Funnel conversion view
CREATE VIEW referral_funnel_stats AS
SELECT
  COUNT(*) as total_signups,
  COUNT(wallet_connected_at) as wallet_connected,
  COUNT(first_action_at) as first_action,
  COUNT(activated_at) as activated,
  COUNT(retained_7day_at) as retained_7day,
  COUNT(high_value_at) as high_value,
  ROUND(COUNT(activated_at)::NUMERIC / NULLIF(COUNT(*), 0) * 100, 2) as activation_rate_pct,
  ROUND(COUNT(retained_7day_at)::NUMERIC / NULLIF(COUNT(activated_at), 0) * 100, 2) as retention_rate_pct
FROM referrals;

-- Top referrers view
CREATE VIEW top_referrers AS
SELECT
  referrer_user_id,
  COUNT(*) as total_referrals,
  COUNT(CASE WHEN status = 'active' THEN 1 END) as active_referrals,
  COUNT(activated_at) as activated_referrals,
  COUNT(retained_7day_at) as retained_referrals,
  COUNT(high_value_at) as high_value_referrals,
  -- Quality score: activated * 2 + retained * 5 + high_value * 10
  (COUNT(activated_at) * 2 + COUNT(retained_7day_at) * 5 + COUNT(high_value_at) * 10) as quality_score
FROM referrals
GROUP BY referrer_user_id
ORDER BY quality_score DESC;

-- ============================================================================
-- SAMPLE DATA (for development/testing)
-- ============================================================================

-- Uncomment to insert sample data
-- INSERT INTO referral_codes (code, referrer_user_id, max_uses, current_uses) VALUES
-- ('TESTCODE1', 'sample-user-uuid-1', 10, 0),
-- ('TESTCODE2', 'sample-user-uuid-2', 10, 3);

COMMIT;

-- ============================================================================
-- ROLLBACK SCRIPT (save for migrations/001_rollback.sql)
-- ============================================================================

/*
BEGIN;

DROP VIEW IF EXISTS top_referrers;
DROP VIEW IF EXISTS referral_funnel_stats;
DROP TRIGGER IF EXISTS update_referrals_updated_at ON referrals;
DROP TRIGGER IF EXISTS update_referral_codes_updated_at ON referral_codes;
DROP FUNCTION IF EXISTS update_updated_at_column();
DROP TABLE IF EXISTS referrals;
DROP TABLE IF EXISTS referral_codes;

COMMIT;
*/
