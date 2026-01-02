/**
 * Transaction Controller
 * HTTP request handlers for transaction operations
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { TransactionService } from '../services/transaction.service.js';
import { createTransactionSchemaZod } from '../schemas/transaction.js';
import { formatValidationError } from '../utils/validation.js';

export class TransactionController {
  constructor(private service: TransactionService) {}

  /**
   * POST /api/transactions
   * Create new transaction
   */
  async createTransaction(request: FastifyRequest<{ Body: unknown }>, reply: FastifyReply) {
    try {
      // Validate request body against Zod schema
      const validation = createTransactionSchemaZod.safeParse(request.body);
      if (!validation.success) {
        return reply.code(400).send(formatValidationError(validation.error));
      }

      const transaction = await this.service.createTransaction(validation.data);

      return reply.code(201).send({
        success: true,
        data: transaction,
        message: 'Transaction created successfully',
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to create transaction');

      const message = error instanceof Error ? error.message : 'Failed to create transaction';

      if (message.includes('Insufficient funds')) {
        return reply.code(400).send({
          success: false,
          error: 'INSUFFICIENT_FUNDS',
          message,
        });
      }

      if (message.includes('Invalid')) {
        return reply.code(400).send({
          success: false,
          error: 'VALIDATION_ERROR',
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
   * GET /api/transactions/:id
   * Get transaction by ID
   */
  async getTransaction(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const transaction = await this.service.getTransaction(id);

      return reply.send({
        success: true,
        data: transaction,
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to get transaction');

      const message = error instanceof Error ? error.message : 'Failed to get transaction';

      if (message.includes('not found')) {
        return reply.code(404).send({
          success: false,
          error: 'TRANSACTION_NOT_FOUND',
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
   * GET /api/transactions
   * List transactions with filters
   */
  async listTransactions(request: FastifyRequest<{ Querystring: unknown }>, reply: FastifyReply) {
    try {
      // Query params are automatically coerced by Fastify
      // Service handles validation of parsed query
      const result = await this.service.listTransactions(request.query as any);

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
   * GET /api/balances/:userId/transactions
   * Get user's transaction history
   */
  async getUserTransactions(
    request: FastifyRequest<{
      Params: { userId: string };
      Querystring: {
        page?: number;
        pageSize?: number;
        transactionType?: string;
      };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { userId } = request.params;
      const result = await this.service.getUserTransactions(userId, request.query);

      return reply.send({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to get user transactions');
      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get user transactions',
      });
    }
  }

  /**
   * GET /api/transactions/stats/:userId
   * Get transaction statistics for user
   */
  async getUserStats(request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) {
    try {
      const { userId } = request.params;
      const stats = await this.service.getUserStats(userId);

      return reply.send({
        success: true,
        data: stats,
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to get user stats');
      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get user stats',
      });
    }
  }
}
