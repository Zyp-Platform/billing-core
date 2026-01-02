import type { Knex } from 'knex';
import db from '../config/database.js';
import type { CreditLimitHistory } from '../types/credit-limit.js';
import type { UserBalance } from '../types/models.js';
import { v4 as uuidv4 } from 'uuid';
import { withDbErrorHandling } from '../utils/db-errors.js';

export class CreditLimitRepository {
  async setCreditLimit(
    userId: string,
    creditLimit: number,
    performedByAdminId: string,
    reason: string,
    trx?: Knex.Transaction
  ): Promise<{ previous: number; new: number }> {
    return withDbErrorHandling(async () => {
      const client = trx || db;

      // Get current limit
      const current = await client('user_balances').where({ user_id: userId }).first<UserBalance>();

      if (!current) {
        throw new Error('User balance not found');
      }

      const previousLimit = parseFloat(current.credit_limit);

      // Update credit limit
      await client('user_balances')
        .where({ user_id: userId })
        .update({
          credit_limit: creditLimit.toFixed(2),
          updated_at: client.fn.now(),
        });

      // Record history
      await client('credit_limit_history').insert({
        id: uuidv4(),
        user_id: userId,
        previous_limit: previousLimit.toFixed(2),
        new_limit: creditLimit.toFixed(2),
        performed_by_admin_id: performedByAdminId,
        reason,
      });

      return {
        previous: previousLimit,
        new: creditLimit,
      };
    });
  }

  async getCreditLimitHistory(
    userId: string,
    page: number,
    limit: number
  ): Promise<{ history: CreditLimitHistory[]; total: number }> {
    const offset = (page - 1) * limit;

    const [history, countResult] = await Promise.all([
      db('credit_limit_history')
        .where({ user_id: userId })
        .orderBy('created_at', 'desc')
        .limit(limit)
        .offset(offset),
      db('credit_limit_history').where({ user_id: userId }).count('* as count').first(),
    ]);

    return {
      history,
      total: parseInt(countResult?.count as string) || 0,
    };
  }

  async listUsersWithCredit(
    page: number,
    limit: number,
    minUtilization?: number
  ): Promise<{ users: UserBalance[]; total: number }> {
    const offset = (page - 1) * limit;

    let query = db('user_balances').where('credit_limit', '>', 0);

    if (minUtilization !== undefined) {
      // Filter by utilization: users where abs(min(balance, 0)) / credit_limit * 100 >= minUtilization
      query = query.whereRaw('ABS(LEAST(balance::numeric, 0)) / credit_limit * 100 >= ?', [
        minUtilization,
      ]);
    }

    const [users, countResult] = await Promise.all([
      query.orderBy('credit_limit', 'desc').limit(limit).offset(offset),
      query.clone().count('* as count').first(),
    ]);

    return {
      users,
      total: parseInt(countResult?.count as string) || 0,
    };
  }
}
