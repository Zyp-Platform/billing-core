import { v4 as uuidv4 } from 'uuid';
import type { Knex } from 'knex';
import type { EventRepository } from '../repositories/event.repository.js';
import type { WebhookRepository } from '../repositories/webhook.repository.js';
import type { Event } from '../types/models.js';
import type { TransactionType } from '../types/enums.js';
import { EventType } from '../types/enums.js';
import type { Queue } from 'bullmq';
import logger from '../utils/logger.js';

export interface BalanceCreditedPayload {
  transactionId: string;
  userId: string;
  amount: string;
  balanceBefore: string;
  balanceAfter: string;
  transactionType: TransactionType;
  performedByAdminId?: string;
}

export interface BalanceDebitedPayload {
  transactionId: string;
  userId: string;
  amount: string;
  balanceBefore: string;
  balanceAfter: string;
  transactionType: TransactionType;
  performedByAdminId?: string;
}

export interface BalanceInitializedPayload {
  userId: string;
  initialBalance: string;
  performedByAdminId: string;
}

export class EventService {
  constructor(
    private eventRepo: EventRepository,
    private webhookRepo: WebhookRepository,
    private webhookQueue: Queue
  ) {}

  /**
   * Emit BALANCE_CREDITED event
   * IMPORTANT: This creates the event WITHIN the transaction
   * Caller must call queueWebhooksForEvent() AFTER transaction commits
   */
  async emitBalanceCredited(
    payload: BalanceCreditedPayload,
    trx: Knex.Transaction
  ): Promise<Event> {
    const event = await this.eventRepo.create(
      {
        id: uuidv4(),
        eventType: EventType.BALANCE_CREDITED,
        aggregateId: payload.userId,
        aggregateType: 'USER_BALANCE',
        payload,
      },
      trx
    );

    logger.debug('Event created within transaction', {
      eventId: event.id,
      eventType: event.event_type,
      userId: payload.userId,
    });

    return event;
  }

  /**
   * Emit BALANCE_DEBITED event
   * IMPORTANT: Call queueWebhooksForEvent() after transaction commits
   */
  async emitBalanceDebited(payload: BalanceDebitedPayload, trx: Knex.Transaction): Promise<Event> {
    const event = await this.eventRepo.create(
      {
        id: uuidv4(),
        eventType: EventType.BALANCE_DEBITED,
        aggregateId: payload.userId,
        aggregateType: 'USER_BALANCE',
        payload,
      },
      trx
    );

    logger.debug('Event created within transaction', {
      eventId: event.id,
      eventType: event.event_type,
      userId: payload.userId,
    });

    return event;
  }

  /**
   * Emit BALANCE_INITIALIZED event
   * IMPORTANT: Call queueWebhooksForEvent() after transaction commits
   */
  async emitBalanceInitialized(
    payload: BalanceInitializedPayload,
    trx: Knex.Transaction
  ): Promise<Event> {
    const event = await this.eventRepo.create(
      {
        id: uuidv4(),
        eventType: EventType.BALANCE_INITIALIZED,
        aggregateId: payload.userId,
        aggregateType: 'USER_BALANCE',
        payload,
      },
      trx
    );

    logger.debug('Event created within transaction', {
      eventId: event.id,
      eventType: event.event_type,
      userId: payload.userId,
    });

    return event;
  }

  /**
   * Queue webhook deliveries for an event
   * MUST be called AFTER transaction commits
   * This is a separate method to ensure explicit post-commit execution
   */
  async queueWebhooksForEvent(event: Event): Promise<void> {
    try {
      logger.info('Queueing webhook deliveries for event', {
        eventId: event.id,
        eventType: event.event_type,
      });

      await this.queueWebhookDeliveries(event);

      logger.info('Successfully queued webhook deliveries', {
        eventId: event.id,
        eventType: event.event_type,
      });
    } catch (error: any) {
      // Log error but don't throw - webhook delivery failures shouldn't affect transaction
      logger.error('Failed to queue webhook deliveries', {
        eventId: event.id,
        eventType: event.event_type,
        error: error.message,
        stack: error.stack,
      });

      // Consider: Send to dead-letter queue or alerting system
      // For now, error is logged and monitoring will catch it
    }
  }

  /**
   * Batch queue webhooks for multiple events (optimization)
   * Useful when multiple events are created in same transaction
   */
  async queueWebhooksForEvents(events: Event[]): Promise<void> {
    for (const event of events) {
      await this.queueWebhooksForEvent(event);
    }
  }

  /**
   * Internal method to queue webhook deliveries
   */
  private async queueWebhookDeliveries(event: Event): Promise<void> {
    // Find all active webhooks subscribed to this event type
    const webhooks = await this.webhookRepo.findActiveByEventType(event.event_type);

    logger.debug('Found webhooks for event type', {
      eventType: event.event_type,
      webhookCount: webhooks.length,
    });

    if (webhooks.length === 0) {
      logger.debug('No webhooks subscribed to event type', {
        eventType: event.event_type,
      });
      return;
    }

    for (const webhook of webhooks) {
      await this.webhookQueue.add(
        'deliver-webhook',
        {
          webhookConfigId: webhook.id,
          eventId: event.id,
          eventType: event.event_type,
          payload: event.payload,
          url: webhook.url,
          secretKey: webhook.secret_key,
          retryConfig: webhook.retry_config,
        },
        {
          attempts: (webhook.retry_config?.max_retries || 3) + 1,
          backoff: {
            type: 'custom',
          },
        }
      );

      logger.debug('Webhook delivery queued', {
        eventId: event.id,
        webhookId: webhook.id,
        url: webhook.url,
      });
    }
  }
}
