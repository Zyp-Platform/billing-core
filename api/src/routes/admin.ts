/**
 * Admin Routes
 * Fastify routes for administrative operations
 */

import type { FastifyInstance } from 'fastify';
import { AdminController } from '../controllers/admin.controller.js';
import { BalanceService } from '../services/balance.service.js';
import { TransactionService } from '../services/transaction.service.js';

export default async function adminRoutes(fastify: FastifyInstance) {
  // Initialize services and controller
  const balanceService = new BalanceService(fastify.prisma);
  const transactionService = new TransactionService(fastify.prisma);
  const controller = new AdminController(balanceService, transactionService);

  // POST /api/admin/balances/:userId/adjust - Adjust user balance
  fastify.post<{
    Params: { userId: string };
    Body: {
      amount: string;
      transactionType: 'CREDIT' | 'DEBIT' | 'ADJUSTMENT';
      performedByAdminId: string;
      note?: string;
    };
  }>(
    '/balances/:userId/adjust',
    {
      schema: {
        tags: ['admin'],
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
            amount: { type: 'string', pattern: '^-?\\d+(\\.\\d{1,2})?$' },
            transactionType: {
              type: 'string',
              enum: ['CREDIT', 'DEBIT', 'ADJUSTMENT'],
            },
            performedByAdminId: { type: 'string' },
            note: { type: 'string' },
          },
          required: ['amount', 'transactionType', 'performedByAdminId'],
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
    async (request, reply) => controller.adjustBalance(request, reply)
  );

  // GET /api/admin/transactions - List all transactions
  fastify.get<{
    Querystring: {
      page?: number;
      pageSize?: number;
      userId?: string;
      transactionType?: string;
      startDate?: string;
      endDate?: string;
    };
  }>(
    '/transactions',
    {
      schema: {
        tags: ['admin'],
        querystring: {
          type: 'object',
          properties: {
            page: { type: 'integer', minimum: 1 },
            pageSize: { type: 'integer', minimum: 1, maximum: 100 },
            userId: { type: 'string' },
            transactionType: { type: 'string' },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' },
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
        },
      },
    },
    async (request, reply) => controller.listAllTransactions(request, reply)
  );

  // GET /api/admin/balances - List all balances
  fastify.get<{
    Querystring: {
      page?: number;
      pageSize?: number;
      sortBy?: 'createdAt' | 'updatedAt' | 'balance';
      sortOrder?: 'asc' | 'desc';
    };
  }>(
    '/balances',
    {
      schema: {
        tags: ['admin'],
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
        },
      },
    },
    async (request, reply) => controller.listAllBalances(request, reply)
  );
}
