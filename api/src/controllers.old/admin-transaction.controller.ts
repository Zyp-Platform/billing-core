import type { Request, Response, NextFunction } from 'express';
import type { TransactionService } from '../services/transaction.service.js';
import type { TransactionFilters } from '../repositories/transaction.repository.js';
import { normalizePagination, buildPaginationMeta } from '../utils/pagination.js';
import { parseDecimal } from '../utils/decimal.js';
import type { TransactionResponse, TransactionListResponse } from '../types/api.js';

export class AdminTransactionController {
  constructor(private transactionService: TransactionService) {}

  async getTransactionById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { transactionId } = req.params;

      const transaction = await this.transactionService.getTransactionById(transactionId);

      const response: TransactionResponse = {
        transaction_id: transaction.id,
        user_id: transaction.user_id,
        transaction_type: transaction.transaction_type,
        amount: parseDecimal(transaction.amount),
        balance_before: parseDecimal(transaction.balance_before),
        balance_after: parseDecimal(transaction.balance_after),
        reference_id: transaction.reference_id,
        performed_by_admin_id: transaction.performed_by_admin_id,
        note: transaction.note,
        created_at: transaction.created_at.toISOString(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getUserTransactions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const query = req.query as any;

      const pagination = normalizePagination(query.page, query.limit);

      const filters: TransactionFilters = {
        transactionType: query.transaction_type,
        startDate: query.start_date ? new Date(query.start_date) : undefined,
        endDate: query.end_date ? new Date(query.end_date) : undefined,
        referenceId: query.reference_id,
      };

      const { transactions, total } = await this.transactionService.getTransactionsByUserId(
        userId,
        filters,
        pagination.page,
        pagination.limit
      );

      const mappedTransactions: TransactionResponse[] = transactions.map((t) => ({
        transaction_id: t.id,
        user_id: t.user_id,
        transaction_type: t.transaction_type,
        amount: parseDecimal(t.amount),
        balance_before: parseDecimal(t.balance_before),
        balance_after: parseDecimal(t.balance_after),
        reference_id: t.reference_id,
        performed_by_admin_id: t.performed_by_admin_id,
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

  async getTransactionsByReference(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { reference_id } = req.query as any;

      if (!reference_id) {
        res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'reference_id query parameter is required',
        });
        return;
      }

      const transactions = await this.transactionService.getTransactionsByReferenceId(reference_id);

      const mappedTransactions: TransactionResponse[] = transactions.map((t) => ({
        transaction_id: t.id,
        user_id: t.user_id,
        transaction_type: t.transaction_type,
        amount: parseDecimal(t.amount),
        balance_before: parseDecimal(t.balance_before),
        balance_after: parseDecimal(t.balance_after),
        reference_id: t.reference_id,
        performed_by_admin_id: t.performed_by_admin_id,
        note: t.note,
        created_at: t.created_at.toISOString(),
      }));

      res.status(200).json({
        reference_id,
        transactions: mappedTransactions,
      });
    } catch (error) {
      next(error);
    }
  }
}
