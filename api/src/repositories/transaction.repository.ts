/**
 * Transaction Repository
 * Data access layer for transaction operations
 */

import type { PrismaClient, Prisma } from '../../prisma/generated/client/index.js';
import { Decimal } from 'decimal.js';

export class TransactionRepository {
  constructor(private prisma: PrismaClient) {}

  /**
   * Find transaction by ID
   */
  async findById(id: string) {
    return this.prisma.transaction.findUnique({
      where: { id },
    });
  }

  /**
   * Find transaction by idempotency key
   */
  async findByIdempotencyKey(idempotencyKey: string) {
    return this.prisma.transaction.findUnique({
      where: { idempotencyKey },
    });
  }

  /**
   * Create new transaction
   */
  async create(data: {
    id?: string;
    idempotencyKey: string;
    userId: string;
    transactionType: string;
    amount: Decimal | string;
    balanceBefore: Decimal | string;
    balanceAfter: Decimal | string;
    referenceId?: string;
    performedByAdminId?: string;
    note?: string;
  }) {
    return this.prisma.transaction.create({
      data: {
        id: data.id,
        idempotencyKey: data.idempotencyKey,
        userId: data.userId,
        transactionType: data.transactionType,
        amount: new Decimal(data.amount),
        balanceBefore: new Decimal(data.balanceBefore),
        balanceAfter: new Decimal(data.balanceAfter),
        referenceId: data.referenceId,
        performedByAdminId: data.performedByAdminId,
        note: data.note,
      },
    });
  }

  /**
   * List transactions with filters and pagination
   */
  async list(options: {
    userId?: string;
    transactionType?: string;
    startDate?: Date;
    endDate?: Date;
    page?: number;
    pageSize?: number;
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = options.page || 1;
    const pageSize = Math.min(options.pageSize || 20, 100);
    const skip = (page - 1) * pageSize;

    const where: Prisma.TransactionWhereInput = {};

    if (options.userId) {
      where.userId = options.userId;
    }
    if (options.transactionType) {
      where.transactionType = options.transactionType;
    }
    if (options.startDate || options.endDate) {
      where.createdAt = {};
      if (options.startDate) {
        where.createdAt.gte = options.startDate;
      }
      if (options.endDate) {
        where.createdAt.lte = options.endDate;
      }
    }

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: {
          createdAt: options.sortOrder || 'desc',
        },
      }),
      this.prisma.transaction.count({ where }),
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
   * Get user's transaction history
   */
  async findByUserId(
    userId: string,
    options: {
      page?: number;
      pageSize?: number;
      transactionType?: string;
    }
  ) {
    const page = options.page || 1;
    const pageSize = Math.min(options.pageSize || 20, 100);
    const skip = (page - 1) * pageSize;

    const where: Prisma.TransactionWhereInput = { userId };
    if (options.transactionType) {
      where.transactionType = options.transactionType;
    }

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.transaction.count({ where }),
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
   * Get transactions by admin ID
   */
  async findByAdminId(
    adminId: string,
    options: {
      page?: number;
      pageSize?: number;
    }
  ) {
    const page = options.page || 1;
    const pageSize = Math.min(options.pageSize || 20, 100);
    const skip = (page - 1) * pageSize;

    const where: Prisma.TransactionWhereInput = {
      performedByAdminId: adminId,
    };

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.transaction.count({ where }),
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
   * Get transaction statistics for a user
   */
  async getUserStats(userId: string) {
    const stats = await this.prisma.transaction.groupBy({
      by: ['transactionType'],
      where: { userId },
      _count: { id: true },
      _sum: { amount: true },
    });

    return stats.map((stat) => ({
      transactionType: stat.transactionType,
      count: stat._count.id,
      totalAmount: stat._sum.amount?.toString() || '0',
    }));
  }
}
