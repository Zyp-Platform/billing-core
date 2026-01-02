/**
 * Vitest Test Setup
 * Runs before all tests to configure the test environment
 *
 * CRITICAL: Environment variables must be set BEFORE importing
 * any modules that depend on them (like Prisma client).
 */

import { beforeAll, afterAll, beforeEach, afterEach } from 'vitest';

// Set environment variables FIRST, before any Prisma imports
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL =
    'postgresql://zyp:zyp_dev@localhost:5432/zyp_user_credit_test';
}

process.env.REDIS_HOST = process.env.REDIS_HOST || 'localhost';
process.env.REDIS_PORT = process.env.REDIS_PORT || '6379';

// NOW import Prisma (after DATABASE_URL is set)
// Use test-specific database module to ensure fresh Prisma client with test config
import { prisma, disconnectPrisma } from './database.js';

// Make prisma available globally for all tests
import type { PrismaClient } from '../database/index.js';

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient;
}

globalThis.prisma = prisma;

/**
 * Global test setup - runs once before all tests
 */
beforeAll(async () => {
  // CRITICAL: Connect Prisma client to database
  try {
    await prisma.$connect();
    console.log('✅ Test database connected');

    // Verify connection with health check
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Test database health check passed');
  } catch (error) {
    console.error('❌ Test database connection failed:', error);
    throw error;
  }
});

/**
 * Global test teardown - runs once after all tests
 */
afterAll(async () => {
  // Disconnect Prisma client
  try {
    await disconnectPrisma();
    console.log('✅ Test database disconnected');
  } catch (error) {
    console.error('❌ Test database disconnection failed:', error);
  }
});

/**
 * Before each test
 */
beforeEach(async () => {
  // Reset mocks if needed
});

/**
 * After each test
 */
afterEach(async () => {
  // Clean up test-specific data
});
