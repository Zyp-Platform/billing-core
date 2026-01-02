/**
 * Balance Routes
 * Fastify routes for balance management
 */

import type { FastifyInstance } from 'fastify';
import { BalanceController } from '../controllers/balance.controller.js';
import { BalanceService } from '../services/balance.service.js';

export default async function balanceRoutes(fastify: FastifyInstance) {
  // Initialize service and controller
  const service = new BalanceService(fastify.prisma);
  const controller = new BalanceController(service);

  // GET /api/balances/:userId - Get user balance
  fastify.get<{ Params: { userId: string } }>(
    '/:userId',
    {
      schema: {
        tags: ['balances'],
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
          500: {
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
    (request, reply) => controller.getBalance(request, reply)
  );

  // POST /api/balances - Create balance (admin only)
  fastify.post<{ Body: unknown }>(
    '/',
    {
      schema: {
        tags: ['balances'],
        body: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string', minLength: 1 },
            balance: { type: 'string', pattern: '^-?\\d+(\\.\\d{1,2})?$' },
            creditLimit: { type: 'string', pattern: '^-?\\d+(\\.\\d{1,2})?$' },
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
          409: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
          500: {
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
    async (request, reply) => controller.createBalance(request, reply)
  );

  // PUT /api/balances/:userId - Update balance (admin only)
  fastify.put<{ Params: { userId: string }; Body: unknown }>(
    '/:userId',
    {
      schema: {
        tags: ['balances'],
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
            balance: { type: 'string', pattern: '^-?\\d+(\\.\\d{1,2})?$' },
            creditLimit: { type: 'string', pattern: '^-?\\d+(\\.\\d{1,2})?$' },
          },
        },
        response: {
          200: {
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
          404: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
          500: {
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
    async (request, reply) => controller.updateBalance(request, reply)
  );

  // GET /api/balances - List all balances (admin only)
  fastify.get<{
    Querystring: {
      page?: number;
      pageSize?: number;
      sortBy?: 'createdAt' | 'updatedAt' | 'balance';
      sortOrder?: 'asc' | 'desc';
    };
  }>(
    '/',
    {
      schema: {
        tags: ['balances'],
        querystring: {
          type: 'object',
          properties: {
            page: { type: 'integer', minimum: 1 },
            pageSize: { type: 'integer', minimum: 1, maximum: 100 },
            sortBy: { type: 'string', enum: ['createdAt', 'updatedAt', 'balance'] },
            sortOrder: { type: 'string', enum: ['asc', 'desc'] },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: { type: 'array' },
              pagination: { type: 'object' },
            },
          },
          500: {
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
    async (request, reply) => controller.listBalances(request, reply)
  );
}
