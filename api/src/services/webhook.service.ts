/**
 * Webhook Service
 * Business logic for webhook operations
 */

import type { PrismaClient } from '../../prisma/generated/client/index.js';
import { WebhookRepository } from '../repositories/webhook.repository.js';

export class WebhookService {
  private repository: WebhookRepository;

  constructor(prisma: PrismaClient) {
    this.repository = new WebhookRepository(prisma);
  }

  /**
   * Create webhook configuration
   */
  async createWebhook(data: {
    url: string;
    secretKey: string;
    events: string[];
    isActive?: boolean;
    retryConfig?: {
      maxRetries: number;
      retryDelayMs: number;
    };
  }) {
    // Validate URL
    try {
      new URL(data.url);
    } catch {
      throw new Error('Invalid webhook URL');
    }

    // Validate events array
    if (!data.events || data.events.length === 0) {
      throw new Error('At least one event must be specified');
    }

    const webhook = await this.repository.create(data);

    return this.formatWebhook(webhook);
  }

  /**
   * Get webhook by ID
   */
  async getWebhook(id: string) {
    const webhook = await this.repository.findById(id);

    if (!webhook) {
      throw new Error(`Webhook not found: ${id}`);
    }

    return this.formatWebhook(webhook);
  }

  /**
   * List webhooks
   */
  async listWebhooks(options?: { page?: number; pageSize?: number }) {
    const result = await this.repository.list(options);

    return {
      data: result.data.map((w) => this.formatWebhook(w)),
      pagination: result.pagination,
    };
  }

  /**
   * Update webhook
   */
  async updateWebhook(
    id: string,
    data: Partial<{
      url: string;
      secretKey: string;
      events: string[];
      isActive: boolean;
      retryConfig: any;
    }>
  ) {
    // Validate if webhook exists
    await this.getWebhook(id);

    // Validate URL if provided
    if (data.url) {
      try {
        new URL(data.url);
      } catch {
        throw new Error('Invalid webhook URL');
      }
    }

    const webhook = await this.repository.update(id, data);

    return this.formatWebhook(webhook);
  }

  /**
   * Delete webhook
   */
  async deleteWebhook(id: string) {
    await this.repository.delete(id);
    return { success: true };
  }

  /**
   * Test webhook (send test event)
   */
  async testWebhook(id: string) {
    const webhook = await this.getWebhook(id);

    // TODO: Implement actual webhook call
    // For now, just return success

    return {
      success: true,
      message: `Test event queued for webhook ${id}`,
      webhookUrl: webhook.url,
    };
  }

  /**
   * Publish event to webhooks
   * Called when transaction is created
   */
  async publishEvent(eventType: string, _payload: any) {
    const activeWebhooks = await this.repository.findActive();

    // Filter webhooks that subscribe to this event
    const subscribedWebhooks = activeWebhooks.filter(
      (w) => (w.events as string[]).includes(eventType) || (w.events as string[]).includes('*')
    );

    if (subscribedWebhooks.length === 0) {
      return { queued: 0 };
    }

    // TODO: Queue webhook deliveries using BullMQ
    // For now, just log
    console.log(
      `Would queue ${subscribedWebhooks.length} webhook deliveries for event ${eventType}`
    );

    return {
      queued: subscribedWebhooks.length,
      eventType,
      webhooks: subscribedWebhooks.map((w) => w.id),
    };
  }

  /**
   * Format webhook for API response
   */
  private formatWebhook(webhook: any) {
    return {
      id: webhook.id,
      url: webhook.url,
      secretKey: webhook.secretKey,
      events: webhook.events,
      isActive: webhook.isActive,
      retryConfig: webhook.retryConfig,
      createdAt: webhook.createdAt.toISOString(),
      updatedAt: webhook.updatedAt.toISOString(),
    };
  }
}
