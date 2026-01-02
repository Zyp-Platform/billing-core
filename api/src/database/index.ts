/**
 * Prisma Client Singleton
 *
 * Prevents multiple instances of Prisma Client in development
 * and ensures proper connection pool management.
 */

import type { Prisma } from '../../prisma/generated/client/index.js';
import { PrismaClient } from '../../prisma/generated/client/index.js';

// Extend global namespace for development hot reload
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

// Prisma Client configuration
const prismaClientOptions: Prisma.PrismaClientOptions = {
  log:
    process.env.NODE_ENV === 'development'
      ? ['query', 'info', 'warn', 'error']
      : ['warn', 'error'],
};

/**
 * Singleton instance of PrismaClient
 * - In production: Creates a single instance
 * - In development/test: Reuses existing instance to prevent connection exhaustion
 */
export const prisma = global.__prisma || new PrismaClient(prismaClientOptions);

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}

/**
 * Graceful shutdown handler
 */
export async function disconnectPrisma() {
  await prisma.$disconnect();
}

// Register shutdown handlers
if (typeof process !== 'undefined') {
  process.on('beforeExit', disconnectPrisma);
  process.on('SIGINT', disconnectPrisma);
  process.on('SIGTERM', disconnectPrisma);
}

/**
 * Database health check
 */
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

export type { PrismaClient };
export default prisma;
