import db from '../config/database.js';
import type { WebhookConfig } from '../types/models.js';
import type { EventType } from '../types/enums.js';

export interface CreateWebhookConfigParams {
  id: string;
  url: string;
  secretKey: string;
  events: EventType[];
  retryConfig?: {
    max_retries: number;
    backoff_seconds: number[];
  };
}

export class WebhookRepository {
  async create(params: CreateWebhookConfigParams): Promise<WebhookConfig> {
    const [webhook] = await db('webhook_configs')
      .insert({
        id: params.id,
        url: params.url,
        secret_key: params.secretKey,
        events: JSON.stringify(params.events),
        retry_config: params.retryConfig ? JSON.stringify(params.retryConfig) : null,
        is_active: true,
      })
      .returning('*');

    return this.mapWebhookConfig(webhook);
  }

  async findById(id: string): Promise<WebhookConfig | null> {
    const webhook = await db('webhook_configs').where({ id }).first();
    return webhook ? this.mapWebhookConfig(webhook) : null;
  }

  async findAll(): Promise<WebhookConfig[]> {
    const webhooks = await db('webhook_configs').orderBy('created_at', 'desc');
    return webhooks.map((w) => this.mapWebhookConfig(w));
  }

  async findActiveByEventType(eventType: EventType): Promise<WebhookConfig[]> {
    const webhooks = await db('webhook_configs')
      .where({ is_active: true })
      .whereRaw('events::jsonb @> ?', [JSON.stringify([eventType])]);

    return webhooks.map((w) => this.mapWebhookConfig(w));
  }

  async delete(id: string): Promise<void> {
    await db('webhook_configs').where({ id }).delete();
  }

  async updateStatus(id: string, isActive: boolean): Promise<void> {
    await db('webhook_configs').where({ id }).update({
      is_active: isActive,
      updated_at: db.fn.now(),
    });
  }

  private mapWebhookConfig(row: any): WebhookConfig {
    return {
      id: row.id,
      url: row.url,
      secret_key: row.secret_key,
      events: typeof row.events === 'string' ? JSON.parse(row.events) : row.events,
      is_active: row.is_active,
      retry_config: row.retry_config
        ? typeof row.retry_config === 'string'
          ? JSON.parse(row.retry_config)
          : row.retry_config
        : undefined,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }
}
