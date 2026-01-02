import type { Request, Response, NextFunction } from 'express';
import type { BalanceService } from '../services/balance.service.js';
import type { TransactionService } from '../services/transaction.service.js';
import { parseDecimal } from '../utils/decimal.js';
import type { BalanceResponse, TransactionResponse } from '../types/api.js';

export class AdminBalanceController {
  constructor(
    private balanceService: BalanceService,
    private transactionService: TransactionService
  ) {}

  async getBalance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;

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

  async initializeBalance(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const body = req.body;

      const balance = await this.balanceService.initialize({
        userId,
        initialBalance: body.initial_balance,
        idempotencyKey: body.idempotency_key,
        performedByAdminId: body.performed_by_admin_id,
      });

      const response: BalanceResponse = {
        user_id: balance.user_id,
        balance: parseDecimal(balance.balance),
        created_at: balance.created_at.toISOString(),
        updated_at: balance.updated_at.toISOString(),
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async addCredits(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const body = req.body;

      const transaction = await this.transactionService.addCredits({
        userId,
        amount: body.amount,
        transactionType: body.transaction_type,
        idempotencyKey: body.idempotency_key,
        referenceId: body.reference_id,
        note: body.note,
        performedByAdminId: body.performed_by_admin_id,
      });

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

  async removeCredits(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const body = req.body;

      const transaction = await this.transactionService.removeCredits({
        userId,
        amount: body.amount,
        transactionType: body.transaction_type,
        idempotencyKey: body.idempotency_key,
        referenceId: body.reference_id,
        note: body.note,
        performedByAdminId: body.performed_by_admin_id,
      });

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

  async getAllBalances(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const balances = await this.balanceService.getAllBalances();

      const response = balances.map((balance) => ({
        user_id: balance.user_id,
        balance: parseDecimal(balance.balance),
        credit_limit: balance.credit_limit ? parseDecimal(balance.credit_limit) : 0,
        updated_at: balance.updated_at.toISOString(),
        version: balance.version,
      }));

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}
