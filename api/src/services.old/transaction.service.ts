import { v4 as uuidv4 } from 'uuid';
import db from '../config/database.js';
import type { BalanceRepository } from '../repositories/balance.repository.js';
import type {
  TransactionRepository,
  TransactionFilters,
} from '../repositories/transaction.repository.js';
import type { EventService } from './event.service.js';
import type { IdempotencyService } from './idempotency.service.js';
import type { Transaction } from '../types/models.js';
import type { TransactionType } from '../types/enums.js';
import { toDecimal } from '../utils/decimal.js';
import { InsufficientBalanceError, DuplicateTransactionError } from '../utils/errors.js';
import logger from '../utils/logger.js';
import { withOptimisticRetry, RetryMetrics } from '../utils/retry.js';

export interface AddCreditsParams {
  userId: string;
  amount: number;
  transactionType: TransactionType;
  idempotencyKey: string;
  referenceId?: string;
  note?: string;
  performedByAdminId: string;
}

export interface RemoveCreditsParams {
  userId: string;
  amount: number;
  transactionType: TransactionType;
  idempotencyKey: string;
  referenceId?: string;
  note?: string;
  performedByAdminId: string;
}

export class TransactionService {
  constructor(
    private balanceRepo: BalanceRepository,
    private transactionRepo: TransactionRepository,
    private eventService: EventService,
    private idempotencyService: IdempotencyService
  ) {}

  async addCredits(params: AddCreditsParams): Promise<Transaction> {
    // Wrap operation with automatic retry on ConcurrencyError
    return withOptimisticRetry(() => this._addCreditsInternal(params), {
      maxRetries: 3,
      baseDelayMs: 100,
      maxDelayMs: 500,
      jitterMs: 50,
      onRetry: (attempt, error) => {
        RetryMetrics.recordAttempt('addCredits');
        logger.info('Retrying addCredits due to concurrency conflict', {
          userId: params.userId,
          attempt,
          error: error.message,
        });
      },
    });
  }

  /**
   * Internal implementation - performs actual credit addition
   * This is the function that gets retried
   */
  private async _addCreditsInternal(params: AddCreditsParams): Promise<Transaction> {
    // Check idempotency
    const existing = await this.idempotencyService.checkKey(params.idempotencyKey);
    if (existing) {
      logger.info('Idempotent request detected for add credits', {
        userId: params.userId,
        idempotencyKey: params.idempotencyKey,
        existingTransactionId: existing.id,
      });
      throw new DuplicateTransactionError(
        'Transaction with this idempotency key already exists',
        existing.id
      );
    }

    // Execute database transaction
    const result = await db.transaction(async (trx) => {
      // Lock balance record
      const balance = await this.balanceRepo.lockForUpdate(params.userId, trx);

      // Calculate new balance
      const amount = toDecimal(params.amount);
      const balanceBefore = toDecimal(balance.balance);
      const balanceAfter = balanceBefore.plus(amount);

      // Create transaction record
      const transaction = await this.transactionRepo.create(
        {
          id: uuidv4(),
          idempotencyKey: params.idempotencyKey,
          userId: params.userId,
          transactionType: params.transactionType,
          amount: amount.toFixed(2),
          balanceBefore: balanceBefore.toFixed(2),
          balanceAfter: balanceAfter.toFixed(2),
          referenceId: params.referenceId,
          performedByAdminId: params.performedByAdminId,
          note: params.note,
        },
        trx
      );

      // Update balance with optimistic lock
      await this.balanceRepo.updateBalance(params.userId, balanceAfter, balance.version, trx);

      // Emit event WITHIN transaction
      const event = await this.eventService.emitBalanceCredited(
        {
          transactionId: transaction.id,
          userId: params.userId,
          amount: amount.toFixed(2),
          balanceBefore: balanceBefore.toFixed(2),
          balanceAfter: balanceAfter.toFixed(2),
          transactionType: params.transactionType,
          performedByAdminId: params.performedByAdminId,
        },
        trx
      );

      logger.info('Credits added', {
        transactionId: transaction.id,
        userId: params.userId,
        amount: amount.toFixed(2),
        balanceAfter: balanceAfter.toFixed(2),
      });

      // Return both transaction and event
      return { transaction, event };
    });

    // Transaction committed successfully at this point
    // Queue webhooks AFTER commit
    await this.eventService.queueWebhooksForEvent(result.event);

    return result.transaction;
  }

  async removeCredits(params: RemoveCreditsParams): Promise<Transaction> {
    // Wrap operation with automatic retry on ConcurrencyError
    return withOptimisticRetry(() => this._removeCreditsInternal(params), {
      maxRetries: 3,
      baseDelayMs: 100,
      maxDelayMs: 500,
      jitterMs: 50,
      onRetry: (attempt, error) => {
        RetryMetrics.recordAttempt('removeCredits');
        logger.info('Retrying removeCredits due to concurrency conflict', {
          userId: params.userId,
          attempt,
          error: error.message,
        });
      },
    });
  }

  /**
   * Internal implementation - performs actual credit removal
   * This is the function that gets retried
   */
  private async _removeCreditsInternal(params: RemoveCreditsParams): Promise<Transaction> {
    // Check idempotency
    const existing = await this.idempotencyService.checkKey(params.idempotencyKey);
    if (existing) {
      logger.info('Idempotent request detected for remove credits', {
        userId: params.userId,
        idempotencyKey: params.idempotencyKey,
        existingTransactionId: existing.id,
      });
      throw new DuplicateTransactionError(
        'Transaction with this idempotency key already exists',
        existing.id
      );
    }

    // Execute database transaction
    const result = await db.transaction(async (trx) => {
      // Lock balance record
      const balance = await this.balanceRepo.lockForUpdate(params.userId, trx);

      // Calculate new balance
      const amount = toDecimal(params.amount);
      const balanceBefore = toDecimal(balance.balance);
      const balanceAfter = balanceBefore.minus(amount);

      // Validate sufficient funds (balance + credit limit)
      const creditLimit = toDecimal(balance.credit_limit);
      const effectiveMinimum = creditLimit.negated();

      if (balanceAfter.lessThan(effectiveMinimum)) {
        const available = balanceBefore.plus(creditLimit);
        throw new InsufficientBalanceError(
          `Insufficient funds. Available: ${available.toFixed(2)} (Balance: ${balanceBefore.toFixed(2)} + Credit: ${creditLimit.toFixed(2)}), Required: ${amount.toFixed(2)}`,
          balanceBefore.toFixed(2),
          amount.toFixed(2)
        );
      }

      // Create transaction record
      const transaction = await this.transactionRepo.create(
        {
          id: uuidv4(),
          idempotencyKey: params.idempotencyKey,
          userId: params.userId,
          transactionType: params.transactionType,
          amount: amount.toFixed(2),
          balanceBefore: balanceBefore.toFixed(2),
          balanceAfter: balanceAfter.toFixed(2),
          referenceId: params.referenceId,
          performedByAdminId: params.performedByAdminId,
          note: params.note,
        },
        trx
      );

      // Update balance with optimistic lock
      await this.balanceRepo.updateBalance(params.userId, balanceAfter, balance.version, trx);

      // Emit event WITHIN transaction
      const event = await this.eventService.emitBalanceDebited(
        {
          transactionId: transaction.id,
          userId: params.userId,
          amount: amount.toFixed(2),
          balanceBefore: balanceBefore.toFixed(2),
          balanceAfter: balanceAfter.toFixed(2),
          transactionType: params.transactionType,
          performedByAdminId: params.performedByAdminId,
        },
        trx
      );

      logger.info('Credits removed', {
        transactionId: transaction.id,
        userId: params.userId,
        amount: amount.toFixed(2),
        balanceAfter: balanceAfter.toFixed(2),
      });

      // Return both transaction and event
      return { transaction, event };
    });

    // Transaction committed successfully at this point
    // Queue webhooks AFTER commit
    await this.eventService.queueWebhooksForEvent(result.event);

    return result.transaction;
  }

  async getTransactionById(id: string): Promise<Transaction> {
    const transaction = await this.transactionRepo.findById(id);
    if (!transaction) {
      throw new Error('Transaction not found');
    }
    return transaction;
  }

  async getTransactionsByUserId(
    userId: string,
    filters: TransactionFilters,
    page: number,
    limit: number
  ): Promise<{ transactions: Transaction[]; total: number }> {
    return await this.transactionRepo.findByUserId(userId, filters, page, limit);
  }

  async getTransactionsByReferenceId(referenceId: string): Promise<Transaction[]> {
    return await this.transactionRepo.findByReferenceId(referenceId);
  }

  async getAllTransactions(
    filters: TransactionFilters,
    page: number,
    limit: number
  ): Promise<{ transactions: Transaction[]; total: number }> {
    return await this.transactionRepo.findAll(filters, page, limit);
  }
}
