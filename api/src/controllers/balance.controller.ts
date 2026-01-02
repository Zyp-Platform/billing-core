/**
 * Balance Controller
 * HTTP request handlers for balance operations
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { BalanceService } from '../services/balance.service.js';
import { createBalanceSchemaZod, updateBalanceSchemaZod } from '../schemas/balance.js';
import { formatValidationError } from '../utils/validation.js';

export class BalanceController {
  constructor(private service: BalanceService) {}

  /**
   * GET /api/balances/:userId
   */
  async getBalance(request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) {
    try {
      const { userId } = request.params;
      const balance = await this.service.getBalance(userId);

      return reply.send({
        success: true,
        data: balance,
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to get balance');
      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get balance',
      });
    }
  }

  /**
   * POST /api/balances
   * Admin only - create new balance
   */
  async createBalance(request: FastifyRequest<{ Body: unknown }>, reply: FastifyReply) {
    try {
      // Validate request body
      const validation = createBalanceSchemaZod.safeParse(request.body);
      if (!validation.success) {
        return reply.code(400).send(formatValidationError(validation.error));
      }

      const balance = await this.service.createBalance(validation.data);

      return reply.code(201).send({
        success: true,
        data: balance,
        message: 'Balance created successfully',
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to create balance');

      const message = error instanceof Error ? error.message : 'Failed to create balance';

      if (message.includes('already exists')) {
        return reply.code(409).send({
          success: false,
          error: 'BALANCE_EXISTS',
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
   * PUT /api/balances/:userId
   * Admin only - update balance
   */
  async updateBalance(
    request: FastifyRequest<{ Params: { userId: string }; Body: unknown }>,
    reply: FastifyReply
  ) {
    try {
      // Validate request body
      const validation = updateBalanceSchemaZod.safeParse(request.body);
      if (!validation.success) {
        return reply.code(400).send(formatValidationError(validation.error));
      }

      const { userId } = request.params;
      const balance = await this.service.updateBalance(userId, validation.data);

      return reply.send({
        success: true,
        data: balance,
        message: 'Balance updated successfully',
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to update balance');

      const message = error instanceof Error ? error.message : 'Failed to update balance';

      if (message.includes('not found')) {
        return reply.code(404).send({
          success: false,
          error: 'BALANCE_NOT_FOUND',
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
   * GET /api/balances
   * Admin only - list all balances
   */
  async listBalances(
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
      const result = await this.service.listBalances(request.query);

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
