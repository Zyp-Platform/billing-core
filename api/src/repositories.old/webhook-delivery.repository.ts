import db from '../config/database.js';
import type { WebhookDelivery } from '../types/models.js';
import type { EventType, WebhookDeliveryStatus } from '../types/enums.js';

export interface CreateWebhookDeliveryParams {
  id: string;
  webhookConfigId: string;
  eventId: string;
  eventType: EventType;
  payload: any;
  status: WebhookDeliveryStatus;
  attempts: number;
}

export interface UpdateWebhookDeliveryStatusParams {
  status: WebhookDeliveryStatus;
  attempts?: number;
  lastAttemptAt?: Date;
  responseStatusCode?: number;
  responseBody?: string;
}

export class WebhookDeliveryRepository {
  async create(params: CreateWebhookDeliveryParams): Promise<WebhookDelivery> {
    const [delivery] = await db('webhook_deliveries')
      .insert({
        id: params.id,
        webhook_config_id: params.webhookConfigId,
        event_id: params.eventId,
        event_type: params.eventType,
        payload: JSON.stringify(params.payload),
        status: params.status,
        attempts: params.attempts,
      })
      .returning('*');

    return this.mapDelivery(delivery);
  }

  async findById(id: string): Promise<WebhookDelivery | null> {
    const delivery = await db('webhook_deliveries').where({ id }).first();
    return delivery ? this.mapDelivery(delivery) : null;
  }

  async updateStatus(
    id: string,
    params: UpdateWebhookDeliveryStatusParams
  ): Promise<WebhookDelivery> {
    const updateData: any = {
      status: params.status,
    };

    if (params.attempts !== undefined) {
      updateData.attempts = params.attempts;
    }
    if (params.lastAttemptAt !== undefined) {
      updateData.last_attempt_at = params.lastAttemptAt;
    }
    if (params.responseStatusCode !== undefined) {
      updateData.response_status_code = params.responseStatusCode;
    }
    if (params.responseBody !== undefined) {
      updateData.response_body = params.responseBody;
    }

    const [delivery] = await db('webhook_deliveries')
      .where({ id })
      .update(updateData)
      .returning('*');

    return this.mapDelivery(delivery);
  }

  async incrementAttempts(id: string): Promise<void> {
    await db('webhook_deliveries').where({ id }).increment('attempts', 1);
  }

  async findByEventId(eventId: string): Promise<WebhookDelivery[]> {
    const deliveries = await db('webhook_deliveries')
      .where({ event_id: eventId })
      .orderBy('created_at', 'desc');

    return deliveries.map((d) => this.mapDelivery(d));
  }

  async findByStatus(
    status: WebhookDeliveryStatus,
    limit: number = 100
  ): Promise<WebhookDelivery[]> {
    const deliveries = await db('webhook_deliveries')
      .where({ status })
      .orderBy('created_at', 'asc')
      .limit(limit);

    return deliveries.map((d) => this.mapDelivery(d));
  }

  private mapDelivery(row: any): WebhookDelivery {
    return {
      id: row.id,
      webhook_config_id: row.webhook_config_id,
      event_id: row.event_id,
      event_type: row.event_type,
      payload: typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload,
      status: row.status,
      attempts: row.attempts,
      last_attempt_at: row.last_attempt_at,
      response_status_code: row.response_status_code,
      response_body: row.response_body,
      created_at: row.created_at,
    };
  }
}
