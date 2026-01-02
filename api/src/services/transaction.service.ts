/**
 * Transaction Service
 * Business logic for transaction operations with balance updates
 */

import type { PrismaClient } from '../../prisma/generated/client/index.js';
import { Decimal } from 'decimal.js';
import { TransactionRepository } from '../repositories/transaction.repository.js';

export class TransactionService {
  private transactionRepo: TransactionRepository;

  constructor(private prisma: PrismaClient) {
    this.transactionRepo = new TransactionRepository(prisma);
  }

  /**
   * Create transaction with atomic balance update
   * Implements idempotency using idempotencyKey
   */
  async createTransaction(data: {
    idempotencyKey: string;
    userId: string;
    transactionType: string;
    amount: string;
    referenceId?: string;
    performedByAdminId?: string;
    note?: string;
  }) {
    // Check idempotency - return existing transaction if key already used
    const existing = await this.transactionRepo.findByIdempotencyKey(data.idempotencyKey);
    if (existing) {
      return this.formatTransaction(existing);
    }

    // Validate amount
    const amount = new Decimal(data.amount);
    if (amount.isNaN() || amount.isZero()) {
      throw new Error('Invalid transaction amount');
    }

    // Use Prisma transaction for atomic operation
    const result = await this.prisma.$transaction(async (tx) => {
      // Get current balance with lock
      const balance = await tx.userBalance.findUnique({
        where: { userId: data.userId },
      });

      if (!balance) {
        // Create balance if it doesn't exist
        await tx.userBalance.create({
          data: {
            userId: data.userId,
            balance: new Decimal(0),
            creditLimit: new Decimal(0),
          },
        });
      }

      const currentBalance = balance?.balance || new Decimal(0);
      const creditLimit = balance?.creditLimit || new Decimal(0);

      // Calculate new balance based on transaction type
      let balanceChange = new Decimal(0);
      if (data.transactionType === 'CREDIT' || data.transactionType === 'REFUND') {
        balanceChange = amount;
      } else if (data.transactionType === 'DEBIT' || data.transactionType === 'PURCHASE') {
        balanceChange = amount.negated();
      } else if (data.transactionType === 'ADJUSTMENT') {
        balanceChange = amount; // Can be positive or negative
      }

      const newBalance = currentBalance.plus(balanceChange);

      // Check if transaction would exceed credit limit (go too negative)
      const minAllowedBalance = creditLimit.negated();
      if (newBalance.lessThan(minAllowedBalance)) {
        throw new Error(
          `Insufficient funds. Current: ${currentBalance}, Credit Limit: ${creditLimit}, ` +
            `Attempting: ${balanceChange}, Would Result: ${newBalance}`
        );
      }

      // Create transaction record
      const transaction = await tx.transaction.create({
        data: {
          idempotencyKey: data.idempotencyKey,
          userId: data.userId,
          transactionType: data.transactionType,
          amount,
          balanceBefore: currentBalance,
          balanceAfter: newBalance,
          referenceId: data.referenceId,
          performedByAdminId: data.performedByAdminId,
          note: data.note,
        },
      });

      // Update balance
      await tx.userBalance.update({
        where: { userId: data.userId },
        data: {
          balance: newBalance,
          version: { increment: 1 },
        },
      });

      return transaction;
    });

    return this.formatTransaction(result);
  }

  /**
   * Get transaction by ID
   */
  async getTransaction(id: string) {
    const transaction = await this.transactionRepo.findById(id);
    if (!transaction) {
      throw new Error(`Transaction not found: ${id}`);
    }

    return this.formatTransaction(transaction);
  }

  /**
   * List transactions with filters
   */
  async listTransactions(options: {
    userId?: string;
    transactionType?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    pageSize?: number;
    sortOrder?: 'asc' | 'desc';
  }) {
    const result = await this.transactionRepo.list({
      userId: options.userId,
      transactionType: options.transactionType,
      startDate: options.startDate ? new Date(options.startDate) : undefined,
      endDate: options.endDate ? new Date(options.endDate) : undefined,
      page: options.page,
      pageSize: options.pageSize,
      sortOrder: options.sortOrder,
    });

    return {
      data: result.data.map((t) => this.formatTransaction(t)),
      pagination: result.pagination,
    };
  }

  /**
   * Get user's transaction history
   */
  async getUserTransactions(
    userId: string,
    options: {
      page?: number;
      pageSize?: number;
      transactionType?: string;
    }
  ) {
    const result = await this.transactionRepo.findByUserId(userId, options);

    return {
      data: result.data.map((t) => this.formatTransaction(t)),
      pagination: result.pagination,
    };
  }

  /**
   * Get transaction statistics for a user
   */
  async getUserStats(userId: string) {
    return this.transactionRepo.getUserStats(userId);
  }

  /**
   * Format transaction for API response
   */
  private formatTransaction(transaction: any) {
    return {
      id: transaction.id,
      idempotencyKey: transaction.idempotencyKey,
      userId: transaction.userId,
      transactionType: transaction.transactionType,
      amount: transaction.amount.toString(),
      balanceBefore: transaction.balanceBefore.toString(),
      balanceAfter: transaction.balanceAfter.toString(),
      referenceId: transaction.referenceId,
      performedByAdminId: transaction.performedByAdminId,
      note: transaction.note,
      createdAt: transaction.createdAt.toISOString(),
    };
  }
}
