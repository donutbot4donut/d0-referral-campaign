/**
 * Referral Code Service
 * Handles generation, validation, and usage tracking of referral codes
 */

import { nanoid } from 'nanoid';
import { db } from '../db';
import { ReferralCode, Referral } from '../models';

interface GenerateCodeOptions {
  userId: string;
  maxUses?: number;
}

interface ValidateCodeResult {
  isValid: boolean;
  code?: ReferralCode;
  reason?: string;
}

export class ReferralCodeService {
  private readonly CODE_LENGTH = 8;
  private readonly DEFAULT_MAX_USES = 10;

  /**
   * Generate a unique referral code for a user
   * @throws Error if user doesn't meet eligibility requirements
   */
  async generateCode(options: GenerateCodeOptions): Promise<ReferralCode> {
    const { userId, maxUses = this.DEFAULT_MAX_USES } = options;

    // Check if user meets eligibility requirements
    await this.checkEligibility(userId);

    // Check if user already has an active code
    const existingCode = await db.referralCodes.findOne({
      where: { referrerUserId: userId, isActive: true },
    });

    if (existingCode) {
      return existingCode;
    }

    // Generate unique code
    let code = this.generateUniqueCode();
    let attempts = 0;
    const MAX_ATTEMPTS = 10;

    while (await this.codeExists(code) && attempts < MAX_ATTEMPTS) {
      code = this.generateUniqueCode();
      attempts++;
    }

    if (attempts >= MAX_ATTEMPTS) {
      throw new Error('Failed to generate unique code');
    }

    // Create referral code record
    const referralCode = await db.referralCodes.create({
      code,
      referrerUserId: userId,
      maxUses,
      currentUses: 0,
      isActive: true,
    });

    return referralCode;
  }

  /**
   * Validate a referral code
   */
  async validateCode(code: string): Promise<ValidateCodeResult> {
    const referralCode = await db.referralCodes.findOne({
      where: { code, isActive: true },
    });

    if (!referralCode) {
      return {
        isValid: false,
        reason: 'Code not found or inactive',
      };
    }

    if (referralCode.currentUses >= referralCode.maxUses) {
      return {
        isValid: false,
        reason: 'Code has reached maximum uses',
        code: referralCode,
      };
    }

    return {
      isValid: true,
      code: referralCode,
    };
  }

  /**
   * Use a referral code (increment usage count)
   */
  async useCode(codeId: string, inviteeUserId: string): Promise<Referral> {
    const referralCode = await db.referralCodes.findByPk(codeId);

    if (!referralCode) {
      throw new Error('Referral code not found');
    }

    // Increment usage count
    await referralCode.increment('currentUses');

    // Create referral record
    const referral = await db.referrals.create({
      referralCodeId: codeId,
      referrerUserId: referralCode.referrerUserId,
      inviteeUserId,
      status: 'pending',
      signupTimestamp: new Date(),
    });

    return referral;
  }

  /**
   * Get referral codes for a user
   */
  async getUserCodes(userId: string): Promise<ReferralCode[]> {
    return db.referralCodes.findAll({
      where: { referrerUserId: userId },
      order: [['createdAt', 'DESC']],
    });
  }

  /**
   * Get usage stats for a code
   */
  async getCodeStats(codeId: string) {
    const code = await db.referralCodes.findByPk(codeId);
    if (!code) {
      throw new Error('Code not found');
    }

    const referrals = await db.referrals.findAll({
      where: { referralCodeId: codeId },
    });

    const stats = {
      code: code.code,
      totalUses: code.currentUses,
      maxUses: code.maxUses,
      remainingUses: code.maxUses - code.currentUses,
      referrals: {
        total: referrals.length,
        pending: referrals.filter(r => r.status === 'pending').length,
        active: referrals.filter(r => r.status === 'active').length,
        flagged: referrals.filter(r => r.status === 'flagged').length,
      },
    };

    return stats;
  }

  /**
   * Deactivate a code (if invitee doesn't meet requirements)
   */
  async deactivateCode(codeId: string, reason: string): Promise<void> {
    const code = await db.referralCodes.findByPk(codeId);
    if (!code) {
      throw new Error('Code not found');
    }

    // Mark as inactive
    await code.update({
      isActive: false,
      deactivationReason: reason,
    });

    // Note: We might want to make it non-regenerable here
    // depending on business logic
  }

  /**
   * Check if user meets eligibility requirements
   */
  private async checkEligibility(userId: string): Promise<void> {
    const user = await db.users.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const accountAge = Date.now() - user.createdAt.getTime();
    const minAccountAge = 14 * 24 * 60 * 60 * 1000; // 14 days in ms

    if (accountAge < minAccountAge) {
      throw new Error('Account must be at least 14 days old');
    }

    if (!user.walletVerified) {
      throw new Error('Wallet must be verified');
    }

    if (!user.twitterVerified) {
      throw new Error('Twitter account must be connected');
    }

    if (!user.telegramVerified) {
      throw new Error('Telegram account must be connected');
    }

    if (!user.onboardingComplete) {
      throw new Error('Onboarding must be completed');
    }

    // Check if user has completed minimum meaningful action
    const hasActivity = await this.checkUserActivity(userId);
    if (!hasActivity) {
      throw new Error('User must complete at least one trade or deposit');
    }

    // Check if user maintained balance for 7 days
    const hasRetention = await this.checkUserRetention(userId);
    if (!hasRetention) {
      throw new Error('User must maintain activity for at least 7 days');
    }
  }

  /**
   * Generate a random unique code
   */
  private generateUniqueCode(): string {
    return nanoid(this.CODE_LENGTH).toUpperCase();
  }

  /**
   * Check if code already exists
   */
  private async codeExists(code: string): Promise<boolean> {
    const count = await db.referralCodes.count({ where: { code } });
    return count > 0;
  }

  /**
   * Check if user has completed meaningful action
   */
  private async checkUserActivity(userId: string): Promise<boolean> {
    // TODO: Implement based on your trading/deposit logic
    // Example: Check if user has at least 1 trade or $50 deposit
    const trades = await db.trades.count({ where: { userId } });
    const deposits = await db.deposits.findAll({ where: { userId } });
    const totalDeposit = deposits.reduce((sum, d) => sum + d.amount, 0);

    return trades > 0 || totalDeposit >= 50;
  }

  /**
   * Check if user has maintained retention (7-day activity)
   */
  private async checkUserRetention(userId: string): Promise<boolean> {
    // TODO: Implement based on your activity tracking
    // Example: Check if user has been active in last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentActivity = await db.activities.count({
      where: {
        userId,
        timestamp: { $gte: sevenDaysAgo },
      },
    });

    return recentActivity > 0;
  }
}

export default new ReferralCodeService();
