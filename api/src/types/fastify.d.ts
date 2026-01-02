import type { PrismaClient } from '../../prisma/generated/client/index.js';
import type { Queue } from 'bullmq';
import type Redis from 'ioredis';

/**
 * Type augmentations for Fastify instance decorators
 *
 * These extend the Fastify instance with custom properties
 * added by plugins (Prisma, Redis, BullMQ queues)
 */
declare module 'fastify' {
  interface FastifyInstance {
    /**
     * Prisma ORM client for database operations
     */
    prisma: PrismaClient;

    /**
     * BullMQ job queues
     */
    queues: {
      webhookQueue: Queue;
    };

    /**
     * Redis client for caching and pub/sub
     */
    redis: Redis;
  }

  /**
   * Custom request properties (for auth integration)
   * Aligned with @zyp/auth-fastify canonical JWT format
   */
  interface FastifyRequest {
    /**
     * Authenticated user information (populated by JWT auth plugin)
     */
    user?: {
      sub: string; // User ID (JWT "sub" claim)
      role?: 'user' | 'admin'; // User role
    };
  }
}

/**
 * Custom error types for the application
 */
export class AppError extends Error {
  statusCode: number;
  code: string;

  constructor(code: string, message: string, statusCode: number = 500) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

/**
 * Common API response types
 */
export interface SuccessResponse<T = unknown> {
  success: true;
  data: T;
}

export interface ErrorResponse {
  success: false;
  error: string;
  message: string;
  details?: unknown;
  stack?: string;
}

export interface PaginatedResponse<T = unknown> {
  success: true;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
