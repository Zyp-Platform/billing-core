/**
 * Credit Limit Controller
 * HTTP request handlers for credit limit operations
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { CreditLimitService } from '../services/credit-limit.service.js';
import { setCreditLimitSchemaZod } from '../schemas/credit-limit.js';
import { formatValidationError } from '../utils/validation.js';

export class CreditLimitController {
  constructor(private service: CreditLimitService) {}

  /**
   * GET /api/credit-limits/:userId
   */
  async getCreditLimit(
    request: FastifyRequest<{ Params: { userId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const { userId } = request.params;
      const result = await this.service.getCreditLimit(userId);

      return reply.send({
        success: true,
        data: result,
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to get credit limit');
      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get credit limit',
      });
    }
  }

  /**
   * POST /api/credit-limits/:userId
   * Set credit limit (admin only)
   */
  async setCreditLimit(
    request: FastifyRequest<{ Params: { userId: string }; Body: unknown }>,
    reply: FastifyReply
  ) {
    try {
      // Validate request body
      const validation = setCreditLimitSchemaZod.safeParse(request.body);
      if (!validation.success) {
        return reply.code(400).send(formatValidationError(validation.error));
      }

      const { userId } = request.params;
      const { creditLimit } = validation.data;

      // Map Zod schema to service method signature
      const result = await this.service.setCreditLimit({
        userId,
        creditLimit,
        performedByAdminId: (request.user as any)?.sub || 'system',
        reason: 'Credit limit updated via API',
      });

      return reply.code(201).send({
        success: true,
        data: result,
        message: 'Credit limit updated successfully',
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to set credit limit');

      const message = error instanceof Error ? error.message : 'Failed to set credit limit';

      if (message.includes('must be')) {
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
   * PUT /api/credit-limits/:userId (alias for POST)
   */
  async updateCreditLimit(
    request: FastifyRequest<{ Params: { userId: string }; Body: unknown }>,
    reply: FastifyReply
  ) {
    return this.setCreditLimit(request, reply);
  }

  /**
   * DELETE /api/credit-limits/:userId
   * Reset credit limit to 0
   */
  async deleteCreditLimit(
    request: FastifyRequest<{
      Params: { userId: string };
      Body: unknown;
    }>,
    reply: FastifyReply
  ) {
    try {
      const { userId } = request.params;
      const result = await this.service.deleteCreditLimit({
        userId,
        ...(request.body as any),
      });

      return reply.send({
        success: true,
        data: result,
        message: 'Credit limit removed successfully',
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to delete credit limit');
      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to delete credit limit',
      });
    }
  }

  /**
   * GET /api/credit-limits/:userId/history
   * Get credit limit change history
   */
  async getCreditLimitHistory(
    request: FastifyRequest<{
      Params: { userId: string };
      Querystring: { page?: number; pageSize?: number };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { userId } = request.params;
      const result = await this.service.getCreditLimitHistory(userId, request.query);

      return reply.send({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to get credit limit history');
      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get credit limit history',
      });
    }
  }
}
