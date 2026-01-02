/**
 * Transaction Routes Tests
 * Tests for transaction management endpoints
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { buildApp } from '../app.js';
import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'crypto';

// Use global prisma instance from test setup
declare const prisma: typeof globalThis.prisma;

describe('Transaction Routes - /api/transactions', () => {
  let app: FastifyInstance;
  const testUserId = 'test-user-tx-' + Date.now();

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    // Clean up test data (only this test file's users)
    await prisma.transaction.deleteMany({
      where: { userId: { startsWith: 'test-user-tx-' } },
    });
    await prisma.userBalance.deleteMany({
      where: { userId: { startsWith: 'test-user-tx-' } },
    });
    await app.close();
  });

  beforeEach(async () => {
    // Clean up test transactions before each test
    await prisma.transaction.deleteMany({
      where: { userId: testUserId },
    });

    // Ensure UserBalance exists for testUserId (required for foreign key)
    await prisma.userBalance.upsert({
      where: { userId: testUserId },
      update: {},
      create: {
        userId: testUserId,
        balance: '1000.00',
        creditLimit: '500.00',
      },
    });
  });

  describe('POST /api/transactions', () => {
    it('should create a credit transaction', async () => {
      const transactionData = {
        idempotencyKey: randomUUID(),
        userId: testUserId,
        transactionType: 'CREDIT',
        amount: '100.00',
        note: 'Test credit',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/transactions',
        payload: transactionData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body.data).toHaveProperty('userId', testUserId);
      expect(body.data).toHaveProperty('transactionType', 'CREDIT');
      expect(body.data).toHaveProperty('amount');
      expect(body).toHaveProperty('message');
    });

    it('should create a debit transaction', async () => {
      const transactionData = {
        idempotencyKey: randomUUID(),
        userId: testUserId,
        transactionType: 'DEBIT',
        amount: '50.00',
        note: 'Test debit',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/transactions',
        payload: transactionData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data.transactionType).toBe('DEBIT');
    });

    it('should create a purchase transaction', async () => {
      const transactionData = {
        idempotencyKey: randomUUID(),
        userId: testUserId,
        transactionType: 'PURCHASE',
        amount: '25.00',
        referenceId: 'order-123',
        note: 'Test purchase',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/transactions',
        payload: transactionData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data.transactionType).toBe('PURCHASE');
      expect(body.data).toHaveProperty('referenceId', 'order-123');
    });

    it('should handle idempotency - duplicate idempotencyKey returns existing transaction', async () => {
      const idempotencyKey = randomUUID();
      const transactionData = {
        idempotencyKey,
        userId: testUserId,
        transactionType: 'CREDIT',
        amount: '100.00',
      };

      // First request
      const response1 = await app.inject({
        method: 'POST',
        url: '/api/transactions',
        payload: transactionData,
      });
      expect(response1.statusCode).toBe(201);
      const body1 = response1.json();

      // Second request with same idempotency key
      const response2 = await app.inject({
        method: 'POST',
        url: '/api/transactions',
        payload: transactionData,
      });
      expect(response2.statusCode).toBe(201);
      const body2 = response2.json();

      // Should return the same transaction
      expect(body1.data.id).toBe(body2.data.id);
    });

    it('should fail without required idempotencyKey', async () => {
      const transactionData = {
        userId: testUserId,
        transactionType: 'CREDIT',
        amount: '100.00',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/transactions',
        payload: transactionData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail with invalid transaction type', async () => {
      const transactionData = {
        idempotencyKey: randomUUID(),
        userId: testUserId,
        transactionType: 'INVALID_TYPE',
        amount: '100.00',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/transactions',
        payload: transactionData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail with invalid amount format', async () => {
      const transactionData = {
        idempotencyKey: randomUUID(),
        userId: testUserId,
        transactionType: 'CREDIT',
        amount: 'invalid-amount',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/transactions',
        payload: transactionData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should create transaction with admin reference', async () => {
      const transactionData = {
        idempotencyKey: randomUUID(),
        userId: testUserId,
        transactionType: 'ADJUSTMENT',
        amount: '75.00',
        performedByAdminId: 'admin-123',
        note: 'Admin adjustment',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/transactions',
        payload: transactionData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data).toHaveProperty('performedByAdminId', 'admin-123');
    });
  });

  describe('GET /api/transactions/:id', () => {
    let transactionId: string;

    beforeEach(async () => {
      // Ensure UserBalance exists for testUserId (required for foreign key)
      await prisma.userBalance.upsert({
        where: { userId: testUserId },
        update: {},
        create: {
          userId: testUserId,
          balance: '1000.00',
          creditLimit: '500.00',
        },
      });

      // Create a test transaction
      const transaction = await prisma.transaction.create({
        data: {
          idempotencyKey: randomUUID(),
          userId: testUserId,
          transactionType: 'CREDIT',
          amount: '100.00',
          balanceBefore: '1000.00',
          balanceAfter: '1100.00',
        },
      });
      transactionId = transaction.id;
    });

    it('should get transaction by ID', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/transactions/${transactionId}`,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body.data).toHaveProperty('id', transactionId);
      expect(body.data).toHaveProperty('userId', testUserId);
    });

    it('should return 404 for non-existent transaction', async () => {
      const fakeId = randomUUID();
      const response = await app.inject({
        method: 'GET',
        url: `/api/transactions/${fakeId}`,
      });

      expect(response.statusCode).toBe(404);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body).toHaveProperty('error', 'TRANSACTION_NOT_FOUND');
    });

    it('should fail with invalid UUID format', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/transactions/invalid-uuid',
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });
  });

  describe('GET /api/transactions', () => {
    beforeEach(async () => {
      // Ensure UserBalance exists for testUserId (required for foreign key)
      await prisma.userBalance.upsert({
        where: { userId: testUserId },
        update: {},
        create: {
          userId: testUserId,
          balance: '1000.00',
          creditLimit: '500.00',
        },
      });

      // Create multiple test transactions
      const transactions = [
        {
          idempotencyKey: randomUUID(),
          userId: testUserId,
          transactionType: 'CREDIT',
          amount: '100.00',
          balanceBefore: '1000.00',
          balanceAfter: '1100.00',
        },
        {
          idempotencyKey: randomUUID(),
          userId: testUserId,
          transactionType: 'DEBIT',
          amount: '50.00',
          balanceBefore: '1100.00',
          balanceAfter: '1050.00',
        },
        {
          idempotencyKey: randomUUID(),
          userId: testUserId,
          transactionType: 'PURCHASE',
          amount: '25.00',
          balanceBefore: '1050.00',
          balanceAfter: '1025.00',
        },
      ];

      await prisma.transaction.createMany({ data: transactions });
    });

    it('should list all transactions with default pagination', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/transactions',
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body).toHaveProperty('pagination');
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.data.length).toBeGreaterThan(0);
    });

    it('should filter transactions by userId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/transactions?userId=${testUserId}`,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data.every((t: any) => t.userId === testUserId)).toBe(true);
    });

    it('should filter transactions by transactionType', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/transactions?transactionType=CREDIT',
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data.every((t: any) => t.transactionType === 'CREDIT')).toBe(true);
    });

    it('should support pagination', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/transactions?page=1&pageSize=2',
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.pagination).toHaveProperty('page', 1);
      expect(body.pagination).toHaveProperty('pageSize', 2);
    });

    it('should support sorting', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/transactions?sortOrder=asc',
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data)).toBe(true);
    });
  });

  describe('GET /api/transactions/users/:userId', () => {
    beforeEach(async () => {
      // Ensure UserBalance exists for testUserId (required for foreign key)
      await prisma.userBalance.upsert({
        where: { userId: testUserId },
        update: {},
        create: {
          userId: testUserId,
          balance: '1000.00',
          creditLimit: '500.00',
        },
      });

      // Create test transactions
      await prisma.transaction.createMany({
        data: [
          {
            idempotencyKey: randomUUID(),
            userId: testUserId,
            transactionType: 'CREDIT',
            amount: '100.00',
            balanceBefore: '1000.00',
            balanceAfter: '1100.00',
          },
          {
            idempotencyKey: randomUUID(),
            userId: testUserId,
            transactionType: 'DEBIT',
            amount: '50.00',
            balanceBefore: '1100.00',
            balanceAfter: '1050.00',
          },
        ],
      });
    });

    it('should get user transactions', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/transactions/users/${testUserId}`,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.data.every((t: any) => t.userId === testUserId)).toBe(true);
    });

    it('should support pagination for user transactions', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/transactions/users/${testUserId}?page=1&pageSize=1`,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.pagination).toHaveProperty('page', 1);
      expect(body.pagination).toHaveProperty('pageSize', 1);
    });

    it('should filter by transaction type', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/transactions/users/${testUserId}?transactionType=CREDIT`,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data.every((t: any) => t.transactionType === 'CREDIT')).toBe(true);
    });
  });

  describe('GET /api/transactions/stats/:userId', () => {
    beforeEach(async () => {
      // Ensure UserBalance exists for testUserId (required for foreign key)
      await prisma.userBalance.upsert({
        where: { userId: testUserId },
        update: {},
        create: {
          userId: testUserId,
          balance: '1000.00',
          creditLimit: '500.00',
        },
      });

      // Create varied transactions for stats
      await prisma.transaction.createMany({
        data: [
          {
            idempotencyKey: randomUUID(),
            userId: testUserId,
            transactionType: 'CREDIT',
            amount: '100.00',
            balanceBefore: '1000.00',
            balanceAfter: '1100.00',
          },
          {
            idempotencyKey: randomUUID(),
            userId: testUserId,
            transactionType: 'CREDIT',
            amount: '200.00',
            balanceBefore: '1100.00',
            balanceAfter: '1300.00',
          },
          {
            idempotencyKey: randomUUID(),
            userId: testUserId,
            transactionType: 'DEBIT',
            amount: '50.00',
            balanceBefore: '1300.00',
            balanceAfter: '1250.00',
          },
        ],
      });
    });

    it('should get user transaction stats', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/transactions/stats/${testUserId}`,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(Array.isArray(body.data)).toBe(true);
    });

    it('should return empty stats for user with no transactions', async () => {
      const noTransUserId = 'no-transactions-user';
      const response = await app.inject({
        method: 'GET',
        url: `/api/transactions/stats/${noTransUserId}`,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data)).toBe(true);
    });
  });
});
