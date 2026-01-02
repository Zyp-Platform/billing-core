/**
 * Test Database Setup
 * Creates a Prisma client instance AFTER test environment is configured
 *
 * CRITICAL: This file must be imported AFTER environment variables are set
 * in test/setup.ts to ensure DATABASE_URL is available.
 */

import type { Prisma } from '../../prisma/generated/client/index.js';
import { PrismaClient } from '../../prisma/generated/client/index.js';

// Prisma Client configuration for tests
const prismaClientOptions: Prisma.PrismaClientOptions = {
  log: ['error'], // Only log errors in tests to reduce noise
  datasourceUrl: process.env.DATABASE_URL, // Explicitly use test DATABASE_URL
};

/**
 * Test-specific Prisma Client instance
 * Created with test database configuration
 */
export const prisma = new PrismaClient(prismaClientOptions);

/**
 * Graceful shutdown handler for tests
 */
export async function disconnectPrisma() {
  await prisma.$disconnect();
}
