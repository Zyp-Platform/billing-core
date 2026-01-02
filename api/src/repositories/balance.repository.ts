/**
 * Balance Repository
 * Data access layer for user balance operations
 */

import type { PrismaClient, Prisma } from '../../prisma/generated/client/index.js';
import { Decimal } from 'decimal.js';

export class BalanceRepository {
  constructor(private prisma: PrismaClient) {}

  /**
   * Find balance by userId
   */
  async findByUserId(userId: string) {
    return this.prisma.userBalance.findUnique({
      where: { userId },
    });
  }

  /**
   * Create new balance for user
   */
  async create(data: {
    userId: string;
    balance?: Decimal | string;
    creditLimit?: Decimal | string;
  }) {
    return this.prisma.userBalance.create({
      data: {
        userId: data.userId,
        balance: data.balance ? new Decimal(data.balance) : new Decimal(0),
        creditLimit: data.creditLimit ? new Decimal(data.creditLimit) : new Decimal(0),
      },
    });
  }

  /**
   * Update balance (admin operation)
   */
  async update(
    userId: string,
    data: {
      balance?: Decimal | string;
      creditLimit?: Decimal | string;
    },
    version?: number
  ) {
    const updateData: Prisma.UserBalanceUpdateInput = {
      version: { increment: 1 },
    };

    if (data.balance !== undefined) {
      updateData.balance = new Decimal(data.balance);
    }
    if (data.creditLimit !== undefined) {
      updateData.creditLimit = new Decimal(data.creditLimit);
    }

    // Optimistic locking using version field
    const whereClause: Prisma.UserBalanceWhereUniqueInput = { userId };
    if (version !== undefined) {
      (whereClause as any).version = version;
    }

    return this.prisma.userBalance.update({
      where: whereClause,
      data: updateData,
    });
  }

  /**
   * Increment balance by amount (for transactions)
   */
  async incrementBalance(userId: string, amount: Decimal | string, version: number) {
    return this.prisma.userBalance.update({
      where: {
        userId,
        version,
      },
      data: {
        balance: { increment: new Decimal(amount) },
        version: { increment: 1 },
      },
    });
  }

  /**
   * Delete balance (admin operation, cascade deletes transactions)
   */
  async delete(userId: string) {
    return this.prisma.userBalance.delete({
      where: { userId },
    });
  }

  /**
   * List all balances with pagination
   */
  async list(options: {
    page?: number;
    pageSize?: number;
    sortBy?: 'createdAt' | 'updatedAt' | 'balance';
    sortOrder?: 'asc' | 'desc';
  }) {
    const page = options.page || 1;
    const pageSize = options.pageSize || 20;
    const skip = (page - 1) * pageSize;

    const [data, total] = await Promise.all([
      this.prisma.userBalance.findMany({
        skip,
        take: pageSize,
        orderBy: {
          [options.sortBy || 'createdAt']: options.sortOrder || 'desc',
        },
      }),
      this.prisma.userBalance.count(),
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
