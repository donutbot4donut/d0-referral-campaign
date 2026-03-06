/**
 * Anti-Sybil Detection Service
 * Multi-layer fraud prevention system
 */

import FingerprintJS from '@fingerprintjs/fingerprintjs-pro';
import { db } from '../db';
import { AntiSybilCheck, Referral } from '../models';

interface SybilCheckResult {
  riskScore: number; // 0-100
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  flaggedReasons: string[];
  shouldFlag: boolean;
}

interface DeviceData {
  fingerprint: string;
  ipAddress: string;
  ipMetadata?: any;
  userAgent?: string;
}

export class AntiSybilService {
  private readonly RISK_THRESHOLDS = {
    low: 20,
    medium: 40,
    high: 60,
    critical: 80,
  };

  /**
   * Run comprehensive sybil detection on a user
   */
  async analyzeUser(userId: string, deviceData: DeviceData): Promise<SybilCheckResult> {
    const checks = await Promise.all([
      this.checkDeviceFingerprint(userId, deviceData.fingerprint),
      this.checkIPClustering(userId, deviceData.ipAddress),
      this.checkWalletClustering(userId),
      this.checkFundingSourceSimilarity(userId),
      this.checkTimeToActionAnomaly(userId),
      this.checkBehavioralSimilarity(userId),
      this.checkHoneypotResult(userId),
      this.checkAICreditsAnomaly(userId),
    ]);

    // Aggregate results
    const flaggedReasons: string[] = [];
    let totalRiskScore = 0;

    checks.forEach(check => {
      if (check.flagged) {
        flaggedReasons.push(check.reason);
        totalRiskScore += check.riskContribution;
      }
    });

    // Normalize risk score to 0-100
    const riskScore = Math.min(100, totalRiskScore);
    const riskLevel = this.getRiskLevel(riskScore);
    const shouldFlag = riskLevel === 'high' || riskLevel === 'critical';

    // Save anti-sybil check record
    await this.saveCheck(userId, {
      deviceFingerprint: deviceData.fingerprint,
      ipAddress: deviceData.ipAddress,
      ipMetadata: deviceData.ipMetadata,
      riskScore,
      riskLevel,
      flaggedReasons,
    });

    // If flagged, update referral status
    if (shouldFlag) {
      await this.flagReferral(userId, flaggedReasons);
    }

    return {
      riskScore,
      riskLevel,
      flaggedReasons,
      shouldFlag,
    };
  }

  /**
   * Check if device fingerprint is shared with other accounts
   */
  private async checkDeviceFingerprint(userId: string, fingerprint: string) {
    const count = await db.antiSybilChecks.count({
      where: {
        deviceFingerprint: fingerprint,
        userId: { $ne: userId }, // Exclude current user
      },
    });

    return {
      flagged: count > 0,
      reason: `Device fingerprint shared with ${count} other account(s)`,
      riskContribution: count * 15, // 15 points per shared device
    };
  }

  /**
   * Check if IP address is part of a suspicious cluster
   */
  private async checkIPClustering(userId: string, ipAddress: string) {
    // Get all users from the same IP subnet (/24)
    const subnet = this.getIPSubnet(ipAddress);
    const count = await db.antiSybilChecks.count({
      where: {
        ipAddress: { $like: `${subnet}%` },
        userId: { $ne: userId },
      },
    });

    // Threshold: 3+ accounts from same subnet is suspicious
    const flagged = count >= 3;

    return {
      flagged,
      reason: `${count} accounts from same IP subnet (${subnet}.*)`,
      riskContribution: flagged ? count * 10 : 0,
    };
  }

  /**
   * Check if wallet is part of a cluster (same funding source)
   */
  private async checkWalletClustering(userId: string) {
    const user = await db.users.findByPk(userId);
    if (!user?.walletAddress) {
      return { flagged: false, reason: '', riskContribution: 0 };
    }

    // Find wallets with same funding source
    const fundingSource = await this.getFundingSource(user.walletAddress);
    if (!fundingSource) {
      return { flagged: false, reason: '', riskContribution: 0 };
    }

    const similarWallets = await db.antiSybilChecks.count({
      where: {
        fundingSourceHash: fundingSource.hash,
        userId: { $ne: userId },
      },
    });

    const flagged = similarWallets >= 2;

    return {
      flagged,
      reason: `Wallet funded from same source as ${similarWallets} other account(s)`,
      riskContribution: flagged ? similarWallets * 20 : 0,
    };
  }

  /**
   * Check for funding source similarity
   */
  private async checkFundingSourceSimilarity(userId: string) {
    // TODO: Implement on-chain analysis
    // Check if multiple wallets were funded from the same exchange/wallet
    return { flagged: false, reason: '', riskContribution: 0 };
  }

  /**
   * Check for time-to-action anomalies
   */
  private async checkTimeToActionAnomaly(userId: string) {
    const referral = await db.referrals.findOne({
      where: { inviteeUserId: userId },
    });

    if (!referral) {
      return { flagged: false, reason: '', riskContribution: 0 };
    }

    const signupTime = referral.signupTimestamp.getTime();
    const walletConnectTime = referral.walletConnectedAt?.getTime();
    const firstActionTime = referral.firstActionAt?.getTime();

    // Suspiciously fast actions (< 30 seconds between steps)
    const tooFast =
      (walletConnectTime && walletConnectTime - signupTime < 30000) ||
      (firstActionTime && walletConnectTime && firstActionTime - walletConnectTime < 30000);

    return {
      flagged: tooFast,
      reason: 'Suspiciously fast onboarding (likely bot)',
      riskContribution: tooFast ? 25 : 0,
    };
  }

  /**
   * Check for behavioral similarity with other accounts
   */
  private async checkBehavioralSimilarity(userId: string) {
    // TODO: Implement ML-based behavioral clustering
    // Compare trading patterns, timestamps, amounts, etc.
    return { flagged: false, reason: '', riskContribution: 0 };
  }

  /**
   * Check honeypot survey results
   */
  private async checkHoneypotResult(userId: string) {
    const check = await db.antiSybilChecks.findOne({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });

    const failed = check && check.honeypotPassed === false;

    return {
      flagged: failed,
      reason: 'Failed honeypot questions in survey',
      riskContribution: failed ? 30 : 0,
    };
  }

  /**
   * Check for AI credits usage anomalies
   */
  private async checkAICreditsAnomaly(userId: string) {
    const user = await db.users.findByPk(userId);
    if (!user) {
      return { flagged: false, reason: '', riskContribution: 0 };
    }

    // Check if user is burning through credits suspiciously fast
    const accountAge = Date.now() - user.createdAt.getTime();
    const ageInDays = accountAge / (24 * 60 * 60 * 1000);

    // Threshold: Using >1000 credits in first 24 hours
    const suspicious = ageInDays < 1 && user.aiCreditsUsed > 1000;

    return {
      flagged: suspicious,
      reason: 'Excessive AI credit usage in first 24 hours',
      riskContribution: suspicious ? 20 : 0,
    };
  }

  /**
   * Get risk level from score
   */
  private getRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
    if (score >= this.RISK_THRESHOLDS.critical) return 'critical';
    if (score >= this.RISK_THRESHOLDS.high) return 'high';
    if (score >= this.RISK_THRESHOLDS.medium) return 'medium';
    return 'low';
  }

  /**
   * Save anti-sybil check record
   */
  private async saveCheck(userId: string, data: any): Promise<void> {
    await db.antiSybilChecks.create({
      userId,
      ...data,
      reviewed: false,
      createdAt: new Date(),
    });
  }

  /**
   * Flag referral as suspicious
   */
  private async flagReferral(userId: string, reasons: string[]): Promise<void> {
    const referral = await db.referrals.findOne({
      where: { inviteeUserId: userId },
    });

    if (referral) {
      await referral.update({
        status: 'flagged',
        flaggedReasons: reasons,
      });

      // Freeze any rewards
      await db.rewards.update(
        { status: 'frozen' },
        { where: { referralId: referral.id } }
      );
    }
  }

  /**
   * Get IP subnet (/24)
   */
  private getIPSubnet(ip: string): string {
    const parts = ip.split('.');
    return parts.slice(0, 3).join('.');
  }

  /**
   * Get funding source for a wallet
   */
  private async getFundingSource(walletAddress: string): Promise<{ hash: string } | null> {
    // TODO: Implement on-chain analysis
    // Query blockchain to find the source of first incoming transaction
    // Return a hash of the funding source
    return null;
  }

  /**
   * Manual review approval
   */
  async approveUser(userId: string, reviewerId: string, notes?: string): Promise<void> {
    const check = await db.antiSybilChecks.findOne({
      where: { userId, reviewed: false },
      order: [['createdAt', 'DESC']],
    });

    if (!check) {
      throw new Error('No pending review found');
    }

    await check.update({
      reviewed: true,
      reviewDecision: 'approved',
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    });

    // Update referral status
    const referral = await db.referrals.findOne({
      where: { inviteeUserId: userId },
    });

    if (referral) {
      await referral.update({ status: 'active' });

      // Unfreeze rewards
      await db.rewards.update(
        { status: 'unlocked' },
        { where: { referralId: referral.id, status: 'frozen' } }
      );
    }
  }

  /**
   * Manual review rejection (ban user)
   */
  async rejectUser(userId: string, reviewerId: string, notes?: string): Promise<void> {
    const check = await db.antiSybilChecks.findOne({
      where: { userId, reviewed: false },
      order: [['createdAt', 'DESC']],
    });

    if (!check) {
      throw new Error('No pending review found');
    }

    await check.update({
      reviewed: true,
      reviewDecision: 'rejected',
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    });

    // Ban user
    const referral = await db.referrals.findOne({
      where: { inviteeUserId: userId },
    });

    if (referral) {
      await referral.update({ status: 'banned' });

      // Permanently remove rewards
      await db.rewards.destroy({
        where: { referralId: referral.id },
      });
    }

    // Ban user from platform (optional)
    await db.users.update(
      { banned: true, banReason: 'Sybil attack' },
      { where: { id: userId } }
    );
  }
}

export default new AntiSybilService();
