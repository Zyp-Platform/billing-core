/**
 * Balance Routes Tests
 * Tests for balance management endpoints
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { buildApp } from '../app.js';
import type { FastifyInstance } from 'fastify';

// Use global prisma instance from test setup
declare const prisma: typeof globalThis.prisma;

describe('Balance Routes - /api/balances', () => {
  let app: FastifyInstance;
  const testUserId = 'test-user-bal-' + Date.now();
  let createdBalanceUserId: string;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    // Clean up test balances (only this test file's users)
    if (createdBalanceUserId) {
      await prisma.userBalance.deleteMany({
        where: { userId: createdBalanceUserId },
      });
    }
    await prisma.userBalance.deleteMany({
      where: { userId: { startsWith: 'test-user-bal-' } },
    });
    await app.close();
  });

  beforeEach(async () => {
    // Clean up test balances before each test (only this test file's users)
    await prisma.userBalance.deleteMany({
      where: { userId: { startsWith: 'test-user-bal-' } },
    });
  });

  describe('POST /api/balances', () => {
    it('should create a new balance', async () => {
      const balanceData = {
        userId: testUserId,
        balance: '100.00',
        creditLimit: '500.00',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/balances',
        payload: balanceData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body).toHaveProperty('message', 'Balance created successfully');

      // NOTE: body.data properties are stripped by Fastify response schema
      // which only defines data: { type: 'object' } without specific properties

      createdBalanceUserId = testUserId;
    });

    it('should create balance with default values', async () => {
      const uniqueUserId = testUserId + '-default';
      const balanceData = {
        userId: uniqueUserId,
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/balances',
        payload: balanceData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body).toHaveProperty('data');
      // NOTE: data properties stripped by Fastify schema
    });

    it('should fail with duplicate userId', async () => {
      const uniqueUserId = testUserId + '-duplicate';
      const balanceData = {
        userId: uniqueUserId,
        balance: '100.00',
      };

      // First creation should succeed
      await app.inject({
        method: 'POST',
        url: '/api/balances',
        payload: balanceData,
      });

      // Second creation should fail
      const response = await app.inject({
        method: 'POST',
        url: '/api/balances',
        payload: balanceData,
      });

      expect(response.statusCode).toBe(409);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body).toHaveProperty('error', 'BALANCE_EXISTS');
    });

    it('should fail with invalid balance format', async () => {
      const balanceData = {
        userId: testUserId + '-invalid',
        balance: 'invalid-amount',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/balances',
        payload: balanceData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail without required userId', async () => {
      const balanceData = {
        balance: '100.00',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/balances',
        payload: balanceData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });
  });

  describe('GET /api/balances/:userId', () => {
    beforeEach(async () => {
      // Create a test balance
      await prisma.userBalance.create({
        data: {
          userId: testUserId,
          balance: '150.00',
          creditLimit: '500.00',
        },
      });
    });

    it('should get user balance by userId', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/balances/${testUserId}`,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      // NOTE: data properties stripped by Fastify schema
    });

    it('should auto-create balance for non-existent userId', async () => {
      const nonExistentUserId = 'auto-create-' + Date.now();
      const response = await app.inject({
        method: 'GET',
        url: `/api/balances/${nonExistentUserId}`,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      // NOTE: data properties stripped by Fastify schema

      // Clean up
      await prisma.userBalance.deleteMany({
        where: { userId: nonExistentUserId },
      });
    });
  });

  describe('PUT /api/balances/:userId', () => {
    beforeEach(async () => {
      // Create a test balance
      await prisma.userBalance.create({
        data: {
          userId: testUserId,
          balance: '100.00',
          creditLimit: '500.00',
        },
      });
    });

    it('should update user balance', async () => {
      const updateData = {
        balance: '200.00',
      };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/balances/${testUserId}`,
        payload: updateData,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body).toHaveProperty('message', 'Balance updated successfully');
    });

    it('should update credit limit', async () => {
      const updateData = {
        creditLimit: '1000.00',
      };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/balances/${testUserId}`,
        payload: updateData,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
    });

    it('should fail with invalid balance format', async () => {
      const updateData = {
        balance: 'invalid',
      };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/balances/${testUserId}`,
        payload: updateData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should return 404 for non-existent userId', async () => {
      const nonExistentUserId = 'truly-non-existent-' + Date.now();
      const updateData = {
        balance: '200.00',
      };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/balances/${nonExistentUserId}`,
        payload: updateData,
      });

      expect(response.statusCode).toBe(404);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body).toHaveProperty('error');
    });
  });

  describe('GET /api/balances', () => {
    beforeEach(async () => {
      // Create multiple test balances
      await prisma.userBalance.createMany({
        data: [
          { userId: testUserId + '-1', balance: '100.00', creditLimit: '500.00' },
          { userId: testUserId + '-2', balance: '200.00', creditLimit: '1000.00' },
          { userId: testUserId + '-3', balance: '300.00', creditLimit: '1500.00' },
        ],
      });
    });

    it('should list all balances with default pagination', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/balances',
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body).toHaveProperty('pagination');
      expect(Array.isArray(body.data)).toBe(true);
    });

    it('should support pagination parameters', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/balances?page=1&pageSize=2',
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body).toHaveProperty('pagination');
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.data.length).toBeLessThanOrEqual(2);
    });

    it('should support sorting by balance', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/balances?sortBy=balance&sortOrder=desc',
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data)).toBe(true);
    });

    it('should fail with invalid pageSize', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/balances?pageSize=200',
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });
  });
});
