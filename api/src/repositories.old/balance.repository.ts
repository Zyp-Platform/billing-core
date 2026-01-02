import type { Knex } from 'knex';
import db from '../config/database.js';
import type { UserBalance } from '../types/models.js';
import type { Decimal } from '../utils/decimal.js';
import { NotFoundError, ConcurrencyError } from '../utils/errors.js';
import { withDbErrorHandling } from '../utils/db-errors.js';

export class BalanceRepository {
  async findByUserId(userId: string): Promise<UserBalance | null> {
    const result = await db('user_balances').where({ user_id: userId }).first();
    return result || null;
  }

  async create(
    userId: string,
    initialBalance: Decimal,
    trx?: Knex.Transaction
  ): Promise<UserBalance> {
    return withDbErrorHandling(async () => {
      const client = trx || db;

      const [balance] = await client('user_balances')
        .insert({
          user_id: userId,
          balance: initialBalance.toFixed(2),
          version: 1,
        })
        .returning('*');

      return balance;
    });
  }

  async updateBalance(
    userId: string,
    newBalance: Decimal,
    expectedVersion: number,
    trx: Knex.Transaction
  ): Promise<UserBalance> {
    // Optimistic locking: only update if version matches
    const [updated] = await trx('user_balances')
      .where({ user_id: userId, version: expectedVersion })
      .update({
        balance: newBalance.toFixed(2),
        version: expectedVersion + 1,
        updated_at: trx.fn.now(),
      })
      .returning('*');

    if (!updated) {
      throw new ConcurrencyError('Balance was modified by another transaction');
    }

    return updated;
  }

  async lockForUpdate(userId: string, trx: Knex.Transaction): Promise<UserBalance> {
    const balance = await trx('user_balances').where({ user_id: userId }).forUpdate().first();

    if (!balance) {
      throw new NotFoundError('User balance not found');
    }

    return balance;
  }

  async exists(userId: string): Promise<boolean> {
    const result = await db('user_balances').where({ user_id: userId }).select(db.raw('1')).first();

    return !!result;
  }
}
