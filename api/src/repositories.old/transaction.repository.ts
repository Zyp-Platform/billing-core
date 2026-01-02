import type { Knex } from 'knex';
import db from '../config/database.js';
import type { Transaction } from '../types/models.js';
import type { TransactionType } from '../types/enums.js';
import { calculateOffset } from '../utils/pagination.js';
import { withDbErrorHandling } from '../utils/db-errors.js';

export interface CreateTransactionParams {
  id: string;
  idempotencyKey: string;
  userId: string;
  transactionType: TransactionType;
  amount: string;
  balanceBefore: string;
  balanceAfter: string;
  referenceId?: string;
  performedByAdminId?: string;
  note?: string;
}

export interface TransactionFilters {
  userId?: string;
  transactionType?: TransactionType;
  startDate?: Date;
  endDate?: Date;
  referenceId?: string;
}

export class TransactionRepository {
  async create(params: CreateTransactionParams, trx?: Knex.Transaction): Promise<Transaction> {
    return withDbErrorHandling(async () => {
      const client = trx || db;

      const [transaction] = await client('transactions')
        .insert({
          id: params.id,
          idempotency_key: params.idempotencyKey,
          user_id: params.userId,
          transaction_type: params.transactionType,
          amount: params.amount,
          balance_before: params.balanceBefore,
          balance_after: params.balanceAfter,
          reference_id: params.referenceId,
          performed_by_admin_id: params.performedByAdminId,
          note: params.note,
        })
        .returning('*');

      return transaction;
    });
  }

  async findById(id: string): Promise<Transaction | null> {
    const transaction = await db('transactions').where({ id }).first();
    return transaction || null;
  }

  async findByIdempotencyKey(key: string): Promise<Transaction | null> {
    const transaction = await db('transactions').where({ idempotency_key: key }).first();
    return transaction || null;
  }

  async findByUserId(
    userId: string,
    filters: TransactionFilters,
    page: number,
    limit: number
  ): Promise<{ transactions: Transaction[]; total: number }> {
    const query = db('transactions').where({ user_id: userId });

    this.applyFilters(query, filters);

    // Get total count
    const [{ count }] = await query.clone().count('* as count');
    const total = parseInt(count as string, 10);

    // Get paginated results
    const transactions = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(calculateOffset(page, limit));

    return { transactions, total };
  }

  async findAll(
    filters: TransactionFilters,
    page: number,
    limit: number
  ): Promise<{ transactions: Transaction[]; total: number }> {
    const query = db('transactions');

    this.applyFilters(query, filters);

    // Get total count
    const [{ count }] = await query.clone().count('* as count');
    const total = parseInt(count as string, 10);

    // Get paginated results
    const transactions = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(calculateOffset(page, limit));

    return { transactions, total };
  }

  async findByReferenceId(referenceId: string): Promise<Transaction[]> {
    return await db('transactions')
      .where({ reference_id: referenceId })
      .orderBy('created_at', 'desc');
  }

  private applyFilters(query: Knex.QueryBuilder, filters: TransactionFilters): void {
    if (filters.userId) {
      query.where({ user_id: filters.userId });
    }

    if (filters.transactionType) {
      query.where({ transaction_type: filters.transactionType });
    }

    if (filters.startDate) {
      query.where('created_at', '>=', filters.startDate);
    }

    if (filters.endDate) {
      query.where('created_at', '<=', filters.endDate);
    }

    if (filters.referenceId) {
      query.where({ reference_id: filters.referenceId });
    }
  }
}
