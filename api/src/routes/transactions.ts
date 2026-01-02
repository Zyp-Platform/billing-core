/**
 * Transaction Routes
 * Fastify routes for transaction management
 */

import type { FastifyInstance } from 'fastify';
import { TransactionController } from '../controllers/transaction.controller.js';
import { TransactionService } from '../services/transaction.service.js';

export default async function transactionRoutes(fastify: FastifyInstance) {
  // Initialize service and controller
  const service = new TransactionService(fastify.prisma);
  const controller = new TransactionController(service);

  // POST /api/transactions - Create transaction
  fastify.post<{ Body: unknown }>(
    '/',
    {
      schema: {
        tags: ['transactions'],
        body: {
          type: 'object',
          required: ['idempotencyKey', 'userId', 'transactionType', 'amount'],
          properties: {
            idempotencyKey: { type: 'string', minLength: 1, maxLength: 255 },
            userId: { type: 'string', minLength: 1 },
            transactionType: {
              type: 'string',
              enum: ['CREDIT', 'DEBIT', 'ADJUSTMENT', 'REFUND', 'PURCHASE'],
            },
            amount: { type: 'string', pattern: '^-?\\d+(\\.\\d{1,2})?$' },
            referenceId: { type: 'string', maxLength: 255 },
            performedByAdminId: { type: 'string', maxLength: 255 },
            note: { type: 'string', maxLength: 1000 },
          },
        },
        response: {
          201: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: { type: 'object', additionalProperties: true },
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
    async (request, reply) => controller.createTransaction(request, reply)
  );

  // GET /api/transactions/:id - Get transaction by ID
  fastify.get<{ Params: { id: string } }>(
    '/:id',
    {
      schema: {
        tags: ['transactions'],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: { type: 'object', additionalProperties: true },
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
    (request, reply) => controller.getTransaction(request, reply)
  );

  // GET /api/transactions - List transactions
  fastify.get<{ Querystring: unknown }>(
    '/',
    {
      schema: {
        tags: ['transactions'],
        querystring: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
            transactionType: { type: 'string' },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' },
            page: { type: 'integer', minimum: 1 },
            pageSize: { type: 'integer', minimum: 1, maximum: 100 },
            sortOrder: { type: 'string', enum: ['asc', 'desc'] },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: { type: 'array', items: { type: 'object', additionalProperties: true } },
              pagination: { type: 'object', additionalProperties: true },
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
    async (request, reply) => controller.listTransactions(request, reply)
  );

  // GET /api/balances/:userId/transactions - Get user's transactions
  fastify.get<{
    Params: { userId: string };
    Querystring: {
      page?: number;
      pageSize?: number;
      transactionType?: string;
    };
  }>(
    '/users/:userId',
    {
      schema: {
        tags: ['transactions'],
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
            transactionType: { type: 'string' },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: { type: 'array', items: { type: 'object', additionalProperties: true } },
              pagination: { type: 'object', additionalProperties: true },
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
    async (request, reply) => controller.getUserTransactions(request, reply)
  );

  // GET /api/transactions/stats/:userId - Get user stats
  fastify.get<{ Params: { userId: string } }>(
    '/stats/:userId',
    {
      schema: {
        tags: ['transactions'],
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
              data: { type: 'array', items: { type: 'object', additionalProperties: true } },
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
    (request, reply) => controller.getUserStats(request, reply)
  );
}
