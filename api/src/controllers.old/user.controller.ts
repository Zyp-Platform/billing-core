import type { Request, Response, NextFunction } from 'express';
import type { BalanceService } from '../services/balance.service.js';
import type { TransactionService } from '../services/transaction.service.js';
import type { TransactionFilters } from '../repositories/transaction.repository.js';
import { normalizePagination, buildPaginationMeta } from '../utils/pagination.js';
import { parseDecimal } from '../utils/decimal.js';
import type { BalanceResponse, TransactionResponse, TransactionListResponse } from '../types/api.js';
import { TransactionType } from '../types/enums.js';

export class UserController {
  constructor(
    private balanceService: BalanceService,
    private transactionService: TransactionService
  ) {}

  async getMyBalance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.auth!.userId;

      const balance = await this.balanceService.getBalance(userId);

      const response: BalanceResponse = {
        user_id: balance.user_id,
        balance: parseDecimal(balance.balance),
        created_at: balance.created_at.toISOString(),
        updated_at: balance.updated_at.toISOString(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getMyTransactions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.auth!.userId;
      const query = req.query as any;

      const pagination = normalizePagination(query.page, query.limit);

      const filters: TransactionFilters = {
        transactionType: query.transaction_type,
        startDate: query.start_date ? new Date(query.start_date) : undefined,
        endDate: query.end_date ? new Date(query.end_date) : undefined,
      };

      const { transactions, total } = await this.transactionService.getTransactionsByUserId(
        userId,
        filters,
        pagination.page,
        pagination.limit
      );

      // Map transactions (exclude performed_by_admin_id for user view)
      const mappedTransactions: TransactionResponse[] = transactions.map((t) => ({
        transaction_id: t.id,
        user_id: t.user_id,
        transaction_type: t.transaction_type,
        amount: parseDecimal(t.amount),
        balance_before: parseDecimal(t.balance_before),
        balance_after: parseDecimal(t.balance_after),
        reference_id: t.reference_id,
        note: t.note,
        created_at: t.created_at.toISOString(),
      }));

      const response: TransactionListResponse = {
        user_id: userId,
        transactions: mappedTransactions,
        pagination: buildPaginationMeta(pagination.page, pagination.limit, total),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async createPurchase(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.auth!.userId;
      const body = req.body;

      const transaction = await this.transactionService.removeCredits({
        userId,
        amount: body.amount,
        transactionType: TransactionType.PURCHASE,
        idempotencyKey: body.idempotency_key,
        referenceId: body.reference_id,
        note: body.note,
        performedByAdminId: undefined,
      });

      const response: TransactionResponse = {
        transaction_id: transaction.id,
        user_id: transaction.user_id,
        transaction_type: transaction.transaction_type,
        amount: parseDecimal(transaction.amount),
        balance_before: parseDecimal(transaction.balance_before),
        balance_after: parseDecimal(transaction.balance_after),
        reference_id: transaction.reference_id,
        note: transaction.note,
        created_at: transaction.created_at.toISOString(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}
