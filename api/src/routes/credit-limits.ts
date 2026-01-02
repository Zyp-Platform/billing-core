/**
 * Credit Limit Routes
 * Fastify routes for credit limit management
 */

import type { FastifyInstance } from 'fastify';
import { CreditLimitController } from '../controllers/credit-limit.controller.js';
import { CreditLimitService } from '../services/credit-limit.service.js';

export default async function creditLimitRoutes(fastify: FastifyInstance) {
  // Initialize service and controller
  const service = new CreditLimitService(fastify.prisma);
  const controller = new CreditLimitController(service);

  // GET /api/credit-limits/:userId - Get current credit limit
  fastify.get<{ Params: { userId: string } }>(
    '/:userId',
    {
      schema: {
        tags: ['credit-limits'],
        params: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
          },
          required: ['userId'],
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: { type: 'object' },
            },
          },
        },
      },
    },
    (request, reply) => controller.getCreditLimit(request, reply)
  );

  // POST /api/credit-limits/:userId - Set credit limit (admin)
  fastify.post<{ Params: { userId: string }; Body: unknown }>(
    '/:userId',
    {
      schema: {
        tags: ['credit-limits'],
        params: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
          },
          required: ['userId'],
        },
        body: {
          type: 'object',
          required: ['limit'],
          properties: {
            limit: { type: 'string', pattern: '^-?\\d+(\\.\\d{1,2})?$' },
            expiresAt: { type: 'string', format: 'date-time' },
          },
        },
        response: {
          201: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: { type: 'object' },
              message: { type: 'string' },
            },
          },
          400: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => controller.setCreditLimit(request, reply)
  );

  // PUT /api/credit-limits/:userId - Update credit limit (admin)
  fastify.put<{ Params: { userId: string }; Body: unknown }>(
    '/:userId',
    {
      schema: {
        tags: ['credit-limits'],
        params: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
          },
          required: ['userId'],
        },
        body: {
          type: 'object',
          properties: {
            limit: { type: 'string', pattern: '^-?\\d+(\\.\\d{1,2})?$' },
            status: { type: 'string', enum: ['ACTIVE', 'SUSPENDED', 'EXPIRED'] },
            expiresAt: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    async (request, reply) => controller.updateCreditLimit(request, reply)
  );

  // DELETE /api/credit-limits/:userId - Remove credit limit (admin)
  fastify.delete<{
    Params: { userId: string };
    Body: { performedByAdminId: string; reason?: string };
  }>(
    '/:userId',
    {
      schema: {
        tags: ['credit-limits'],
        params: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
          },
          required: ['userId'],
        },
        body: {
          type: 'object',
          properties: {
            performedByAdminId: { type: 'string' },
            reason: { type: 'string' },
          },
          required: ['performedByAdminId'],
        },
      },
    },
    async (request, reply) => controller.deleteCreditLimit(request, reply)
  );

  // GET /api/credit-limits/:userId/history - Get history
  fastify.get<{
    Params: { userId: string };
    Querystring: { page?: number; pageSize?: number };
  }>(
    '/:userId/history',
    {
      schema: {
        tags: ['credit-limits'],
        params: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
          },
          required: ['userId'],
        },
        querystring: {
          type: 'object',
          properties: {
            page: { type: 'integer', minimum: 1 },
            pageSize: { type: 'integer', minimum: 1, maximum: 100 },
          },
        },
      },
    },
    async (request, reply) => controller.getCreditLimitHistory(request, reply)
  );
}
