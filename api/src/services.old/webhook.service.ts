import { v4 as uuidv4 } from 'uuid';
import type { WebhookRepository } from '../repositories/webhook.repository.js';
import type { WebhookConfig } from '../types/models.js';
import type { EventType } from '../types/enums.js';
import logger from '../utils/logger.js';

export interface CreateWebhookParams {
  url: string;
  secretKey: string;
  events: EventType[];
  retryConfig?: {
    max_retries: number;
    backoff_seconds: number[];
  };
}

export class WebhookService {
  constructor(private webhookRepo: WebhookRepository) {}

  async createWebhook(params: CreateWebhookParams): Promise<WebhookConfig> {
    const webhook = await this.webhookRepo.create({
      id: uuidv4(),
      url: params.url,
      secretKey: params.secretKey,
      events: params.events,
      retryConfig: params.retryConfig,
    });

    logger.info('Webhook created', {
      webhookId: webhook.id,
      url: webhook.url,
      events: webhook.events,
    });

    return webhook;
  }

  async getWebhook(id: string): Promise<WebhookConfig | null> {
    return await this.webhookRepo.findById(id);
  }

  async listWebhooks(): Promise<WebhookConfig[]> {
    return await this.webhookRepo.findAll();
  }

  async deleteWebhook(id: string): Promise<void> {
    await this.webhookRepo.delete(id);

    logger.info('Webhook deleted', { webhookId: id });
  }

  async activateWebhook(id: string): Promise<void> {
    await this.webhookRepo.updateStatus(id, true);

    logger.info('Webhook activated', { webhookId: id });
  }

  async deactivateWebhook(id: string): Promise<void> {
    await this.webhookRepo.updateStatus(id, false);

    logger.info('Webhook deactivated', { webhookId: id });
  }
}
