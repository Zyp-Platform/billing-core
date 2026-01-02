/**
 * Admin Controller
 * HTTP request handlers for admin operations
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { BalanceService } from '../services/balance.service.js';
import type { TransactionService } from '../services/transaction.service.js';

export class AdminController {
  constructor(
    private balanceService: BalanceService,
    private transactionService: TransactionService
  ) {}

  /**
   * POST /api/admin/balances/:userId/adjust
   * Admin balance adjustment
   */
  async adjustBalance(
    request: FastifyRequest<{
      Params: { userId: string };
      Body: {
        amount: string;
        transactionType: 'CREDIT' | 'DEBIT' | 'ADJUSTMENT';
        performedByAdminId: string;
        note?: string;
      };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { userId } = request.params;
      const { amount, transactionType, performedByAdminId, note } = request.body;

      // Generate idempotency key based on admin ID + timestamp
      const idempotencyKey = `admin-${performedByAdminId}-${Date.now()}-${Math.random()}`;

      const transaction = await this.transactionService.createTransaction({
        idempotencyKey,
        userId,
        transactionType,
        amount,
        performedByAdminId,
        note,
      });

      return reply.code(201).send({
        success: true,
        data: transaction,
        message: 'Balance adjusted successfully',
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to adjust balance');

      const message = error instanceof Error ? error.message : 'Failed to adjust balance';

      if (message.includes('Insufficient funds')) {
        return reply.code(400).send({
          success: false,
          error: 'INSUFFICIENT_FUNDS',
          message,
        });
      }

      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message,
      });
    }
  }

  /**
   * GET /api/admin/transactions
   * List all transactions (admin view)
   */
  async listAllTransactions(
    request: FastifyRequest<{
      Querystring: {
        page?: number;
        pageSize?: number;
        userId?: string;
        transactionType?: string;
        startDate?: string;
        endDate?: string;
      };
    }>,
    reply: FastifyReply
  ) {
    try {
      const result = await this.transactionService.listTransactions(request.query);

      return reply.send({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to list transactions');
      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to list transactions',
      });
    }
  }

  /**
   * GET /api/admin/balances
   * List all balances (admin view)
   */
  async listAllBalances(
    request: FastifyRequest<{
      Querystring: {
        page?: number;
        pageSize?: number;
        sortBy?: 'createdAt' | 'updatedAt' | 'balance';
        sortOrder?: 'asc' | 'desc';
      };
    }>,
    reply: FastifyReply
  ) {
    try {
      const result = await this.balanceService.listBalances(request.query);

      return reply.send({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to list balances');
      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to list balances',
      });
    }
  }
}
