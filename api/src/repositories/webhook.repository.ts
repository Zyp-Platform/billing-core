/**
 * Webhook Repository
 * Data access layer for webhook configurations
 */

import type { PrismaClient } from '../../prisma/generated/client/index.js';

export class WebhookRepository {
  constructor(private prisma: PrismaClient) {}

  /**
   * Create webhook configuration
   */
  async create(data: {
    url: string;
    secretKey: string;
    events: string[];
    isActive?: boolean;
    retryConfig?: any;
  }) {
    return this.prisma.webhookConfig.create({
      data: {
        url: data.url,
        secretKey: data.secretKey,
        events: data.events,
        isActive: data.isActive ?? true,
        retryConfig: data.retryConfig || { maxRetries: 3, retryDelayMs: 5000 },
      },
    });
  }

  /**
   * Find webhook config by ID
   */
  async findById(id: string) {
    return this.prisma.webhookConfig.findUnique({
      where: { id },
    });
  }

  /**
   * Find all active webhooks
   */
  async findActive() {
    return this.prisma.webhookConfig.findMany({
      where: { isActive: true },
    });
  }

  /**
   * List all webhook configs with pagination
   */
  async list(options?: { page?: number; pageSize?: number }) {
    const page = options?.page || 1;
    const pageSize = Math.min(options?.pageSize || 20, 100);
    const skip = (page - 1) * pageSize;

    const [data, total] = await Promise.all([
      this.prisma.webhookConfig.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.webhookConfig.count(),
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
   * Update webhook config
   */
  async update(
    id: string,
    data: Partial<{
      url: string;
      secretKey: string;
      events: string[];
      isActive: boolean;
      retryConfig: any;
    }>
  ) {
    return this.prisma.webhookConfig.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete webhook config
   */
  async delete(id: string) {
    return this.prisma.webhookConfig.delete({
      where: { id },
    });
  }
}
