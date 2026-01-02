/**
 * Credit Limit Repository
 * Data access layer for credit limit history
 */

import type { PrismaClient, Prisma } from '../../prisma/generated/client/index.js';
import { Decimal } from 'decimal.js';

export class CreditLimitRepository {
  constructor(private prisma: PrismaClient) {}

  /**
   * Record credit limit change in history
   */
  async createHistory(data: {
    userId: string;
    previousLimit: Decimal | string;
    newLimit: Decimal | string;
    performedByAdminId: string;
    reason?: string;
  }) {
    return this.prisma.creditLimitHistory.create({
      data: {
        userId: data.userId,
        previousLimit: new Decimal(data.previousLimit),
        newLimit: new Decimal(data.newLimit),
        performedByAdminId: data.performedByAdminId,
        reason: data.reason,
      },
    });
  }

  /**
   * Get credit limit history for a user
   */
  async getHistory(
    userId: string,
    options?: {
      page?: number;
      pageSize?: number;
    }
  ) {
    const page = options?.page || 1;
    const pageSize = Math.min(options?.pageSize || 20, 100);
    const skip = (page - 1) * pageSize;

    const where: Prisma.CreditLimitHistoryWhereInput = { userId };

    const [data, total] = await Promise.all([
      this.prisma.creditLimitHistory.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.creditLimitHistory.count({ where }),
    ]);

    return {
      data,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  /**
   * Get all credit limit changes by admin
   */
  async getByAdminId(
    adminId: string,
    options?: {
      page?: number;
      pageSize?: number;
    }
  ) {
    const page = options?.page || 1;
    const pageSize = Math.min(options?.pageSize || 20, 100);
    const skip = (page - 1) * pageSize;

    const where: Prisma.CreditLimitHistoryWhereInput = {
      performedByAdminId: adminId,
    };

    const [data, total] = await Promise.all([
      this.prisma.creditLimitHistory.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.creditLimitHistory.count({ where }),
    ]);

    return {
      data,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }
}
