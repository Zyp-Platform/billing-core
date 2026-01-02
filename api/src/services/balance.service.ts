/**
 * Balance Service
 * Business logic for balance operations
 */

import type { PrismaClient } from '../../prisma/generated/client/index.js';
import { Decimal } from 'decimal.js';
import { BalanceRepository } from '../repositories/balance.repository.js';

export class BalanceService {
  private repository: BalanceRepository;

  constructor(prisma: PrismaClient) {
    this.repository = new BalanceRepository(prisma);
  }

  /**
   * Get user balance
   * Creates a new balance if one doesn't exist
   */
  async getBalance(userId: string) {
    let balance = await this.repository.findByUserId(userId);

    // Auto-create balance if it doesn't exist
    if (!balance) {
      balance = await this.repository.create({
        userId,
        balance: '0.00',
        creditLimit: '0.00',
      });
    }

    return {
      userId: balance.userId,
      balance: balance.balance.toString(),
      creditLimit: balance.creditLimit.toString(),
      createdAt: balance.createdAt.toISOString(),
      updatedAt: balance.updatedAt.toISOString(),
      version: balance.version,
    };
  }

  /**
   * Create balance for user (admin operation)
   */
  async createBalance(data: { userId: string; balance?: string; creditLimit?: string }) {
    // Check if balance already exists
    const existing = await this.repository.findByUserId(data.userId);
    if (existing) {
      throw new Error(`Balance already exists for user ${data.userId}`);
    }

    const balance = await this.repository.create({
      userId: data.userId,
      balance: data.balance || '0.00',
      creditLimit: data.creditLimit || '0.00',
    });

    return {
      userId: balance.userId,
      balance: balance.balance.toString(),
      creditLimit: balance.creditLimit.toString(),
      createdAt: balance.createdAt.toISOString(),
      updatedAt: balance.updatedAt.toISOString(),
      version: balance.version,
    };
  }

  /**
   * Update balance (admin operation)
   */
  async updateBalance(
    userId: string,
    data: {
      balance?: string;
      creditLimit?: string;
    }
  ) {
    const existing = await this.repository.findByUserId(userId);
    if (!existing) {
      throw new Error(`Balance not found for user ${userId}`);
    }

    // Validate amounts
    if (data.balance !== undefined) {
      const balanceDecimal = new Decimal(data.balance);
      if (balanceDecimal.isNaN()) {
        throw new Error('Invalid balance amount');
      }
    }

    if (data.creditLimit !== undefined) {
      const creditLimitDecimal = new Decimal(data.creditLimit);
      if (creditLimitDecimal.isNaN() || creditLimitDecimal.isNegative()) {
        throw new Error('Invalid credit limit amount');
      }
    }

    const balance = await this.repository.update(
      userId,
      {
        balance: data.balance,
        creditLimit: data.creditLimit,
      },
      existing.version
    );

    return {
      userId: balance.userId,
      balance: balance.balance.toString(),
      creditLimit: balance.creditLimit.toString(),
      createdAt: balance.createdAt.toISOString(),
      updatedAt: balance.updatedAt.toISOString(),
      version: balance.version,
    };
  }

  /**
   * Check if user has sufficient funds
   */
  async hasSufficientFunds(userId: string, amount: Decimal | string): Promise<boolean> {
    const balance = await this.repository.findByUserId(userId);
    if (!balance) return false;

    const amountDecimal = new Decimal(amount);
    const totalAvailable = balance.balance.plus(balance.creditLimit);

    return totalAvailable.greaterThanOrEqualTo(amountDecimal);
  }

  /**
   * Get available balance (balance + credit limit)
   */
  async getAvailableBalance(userId: string): Promise<string> {
    const balance = await this.repository.findByUserId(userId);
    if (!balance) return '0.00';

    return balance.balance.plus(balance.creditLimit).toString();
  }

  /**
   * List all balances (admin operation)
   */
  async listBalances(options: {
    page?: number;
    pageSize?: number;
    sortBy?: 'createdAt' | 'updatedAt' | 'balance';
    sortOrder?: 'asc' | 'desc';
  }) {
    const result = await this.repository.list(options);

    return {
      data: result.data.map((balance) => ({
        userId: balance.userId,
        balance: balance.balance.toString(),
        creditLimit: balance.creditLimit.toString(),
        createdAt: balance.createdAt.toISOString(),
        updatedAt: balance.updatedAt.toISOString(),
        version: balance.version,
      })),
      pagination: result.pagination,
    };
  }
}
