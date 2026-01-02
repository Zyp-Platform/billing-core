/**
 * Credit Limit Service
 * Business logic for credit limit operations
 */

import type { PrismaClient } from '../../prisma/generated/client/index.js';
import { Decimal } from 'decimal.js';
import { BalanceRepository } from '../repositories/balance.repository.js';
import { CreditLimitRepository } from '../repositories/credit-limit.repository.js';

export class CreditLimitService {
  private balanceRepo: BalanceRepository;
  private historyRepo: CreditLimitRepository;

  constructor(private prisma: PrismaClient) {
    this.balanceRepo = new BalanceRepository(prisma);
    this.historyRepo = new CreditLimitRepository(prisma);
  }

  /**
   * Get current credit limit for user
   */
  async getCreditLimit(userId: string) {
    const balance = await this.balanceRepo.findByUserId(userId);

    if (!balance) {
      // Auto-create balance if it doesn't exist
      const newBalance = await this.balanceRepo.create({
        userId,
        balance: '0.00',
        creditLimit: '0.00',
      });

      return {
        userId: newBalance.userId,
        creditLimit: newBalance.creditLimit.toString(),
        updatedAt: newBalance.updatedAt.toISOString(),
      };
    }

    return {
      userId: balance.userId,
      creditLimit: balance.creditLimit.toString(),
      updatedAt: balance.updatedAt.toISOString(),
    };
  }

  /**
   * Set credit limit for user (admin operation)
   */
  async setCreditLimit(data: {
    userId: string;
    creditLimit: string;
    performedByAdminId: string;
    reason?: string;
  }) {
    const creditLimitDecimal = new Decimal(data.creditLimit);

    // Validate
    if (creditLimitDecimal.isNaN() || creditLimitDecimal.isNegative()) {
      throw new Error('Credit limit must be a non-negative number');
    }

    // Use transaction for atomic update
    const result = await this.prisma.$transaction(async (tx) => {
      // Get or create balance
      let balance = await tx.userBalance.findUnique({
        where: { userId: data.userId },
      });

      if (!balance) {
        balance = await tx.userBalance.create({
          data: {
            userId: data.userId,
            balance: new Decimal(0),
            creditLimit: creditLimitDecimal,
          },
        });

        // Record history
        await tx.creditLimitHistory.create({
          data: {
            userId: data.userId,
            previousLimit: new Decimal(0),
            newLimit: creditLimitDecimal,
            performedByAdminId: data.performedByAdminId,
            reason: data.reason || 'Initial credit limit set',
          },
        });

        return balance;
      }

      const previousLimit = balance.creditLimit;

      // Update credit limit
      balance = await tx.userBalance.update({
        where: { userId: data.userId },
        data: {
          creditLimit: creditLimitDecimal,
          version: { increment: 1 },
        },
      });

      // Record history
      await tx.creditLimitHistory.create({
        data: {
          userId: data.userId,
          previousLimit,
          newLimit: creditLimitDecimal,
          performedByAdminId: data.performedByAdminId,
          reason: data.reason,
        },
      });

      return balance;
    });

    return {
      userId: result.userId,
      creditLimit: result.creditLimit.toString(),
      updatedAt: result.updatedAt.toISOString(),
    };
  }

  /**
   * Get credit limit change history
   */
  async getCreditLimitHistory(
    userId: string,
    options?: {
      page?: number;
      pageSize?: number;
    }
  ) {
    const result = await this.historyRepo.getHistory(userId, options);

    return {
      data: result.data.map((entry) => ({
        id: entry.id,
        userId: entry.userId,
        previousLimit: entry.previousLimit.toString(),
        newLimit: entry.newLimit.toString(),
        performedByAdminId: entry.performedByAdminId,
        reason: entry.reason,
        createdAt: entry.createdAt.toISOString(),
      })),
      pagination: result.pagination,
    };
  }

  /**
   * Delete credit limit (reset to 0)
   */
  async deleteCreditLimit(data: { userId: string; performedByAdminId: string; reason?: string }) {
    return this.setCreditLimit({
      userId: data.userId,
      creditLimit: '0.00',
      performedByAdminId: data.performedByAdminId,
      reason: data.reason || 'Credit limit removed',
    });
  }
}
