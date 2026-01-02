import type { Job } from 'bullmq';
import { Worker } from 'bullmq';
import axios from 'axios';
import redis from '../config/redis.js';
import { CONSTANTS } from '../config/constants.js';
import { env } from '../config/env.js';
import { WebhookDeliveryRepository } from '../repositories/webhook-delivery.repository.js';
import type { EventType} from '../types/enums.js';
import { WebhookDeliveryStatus } from '../types/enums.js';
import { generateHmacSignature } from '../utils/crypto.js';
import logger from '../utils/logger.js';
import { webhookQueue } from './queue.js';

interface WebhookJobData {
  webhookConfigId: string;
  eventId: string;
  eventType: EventType;
  payload: any;
  url: string;
  secretKey: string;
  retryConfig?: {
    max_retries: number;
    backoff_seconds: number[];
  };
  attemptNumber?: number; // Track manual attempt number
}

const webhookDeliveryRepo = new WebhookDeliveryRepository();

export async function processWebhookDelivery(job: Job<WebhookJobData>): Promise<void> {
  const {
    webhookConfigId,
    eventId,
    eventType,
    payload,
    url,
    secretKey,
    retryConfig,
    attemptNumber = 1,
  } = job.data;

  const deliveryId = `del_${eventId}_${webhookConfigId}`;

  logger.info('Processing webhook delivery', {
    deliveryId,
    webhookConfigId,
    eventId,
    eventType,
    attempt: attemptNumber,
  });

  // Create or update delivery record
  const existingDelivery = await webhookDeliveryRepo.findById(deliveryId);

  if (!existingDelivery) {
    await webhookDeliveryRepo.create({
      id: deliveryId,
      webhookConfigId,
      eventId,
      eventType,
      payload,
      status: WebhookDeliveryStatus.PENDING,
      attempts: attemptNumber,
    });
  } else {
    await webhookDeliveryRepo.updateStatus(existingDelivery.id, {
      status: WebhookDeliveryStatus.RETRYING,
      attempts: attemptNumber,
    });
  }

  try {
    // Prepare webhook payload
    const webhookPayload = {
      event_id: eventId,
      event_type: eventType,
      timestamp: new Date().toISOString(),
      data: payload,
    };

    const payloadString = JSON.stringify(webhookPayload);

    // Generate HMAC signature
    const signature = generateHmacSignature(payloadString, secretKey);

    const startTime = Date.now();

    // Send HTTP request
    const response = await axios.post(url, webhookPayload, {
      headers: {
        'Content-Type': 'application/json',
        [CONSTANTS.WEBHOOK.SIGNATURE_HEADER]: `sha256=${signature}`,
        [CONSTANTS.WEBHOOK.EVENT_TYPE_HEADER]: eventType,
        [CONSTANTS.WEBHOOK.DELIVERY_ID_HEADER]: deliveryId,
      },
      timeout: env.webhook.timeoutMs,
      validateStatus: () => true, // Don't throw on any status code
    });

    const latency = Date.now() - startTime;

    // Success: 2xx status codes
    if (response.status >= 200 && response.status < 300) {
      await webhookDeliveryRepo.updateStatus(existingDelivery?.id || deliveryId, {
        status: WebhookDeliveryStatus.SUCCESS,
        attempts: attemptNumber,
        lastAttemptAt: new Date(),
        responseStatusCode: response.status,
        responseBody: JSON.stringify(response.data).substring(0, 1000),
      });

      logger.info('Webhook delivered successfully', {
        deliveryId,
        webhookConfigId,
        eventId,
        statusCode: response.status,
        latency,
      });

      return; // Success - no retry needed
    }

    // Non-2xx status - treat as failure
    throw new Error(
      `Webhook delivery failed with status ${response.status}: ${JSON.stringify(response.data)}`
    );
  } catch (error: any) {
    const errorMessage = error.message || 'Unknown error';

    logger.warn('Webhook delivery attempt failed', {
      deliveryId,
      webhookConfigId,
      eventId,
      attemptNumber,
      error: errorMessage,
    });

    // Determine if we should retry
    const maxRetries = retryConfig?.max_retries || env.webhook.maxRetries || 3;
    const isLastAttempt = attemptNumber >= maxRetries;

    if (isLastAttempt) {
      // Final failure - mark as failed
      await webhookDeliveryRepo.updateStatus(existingDelivery?.id || deliveryId, {
        status: WebhookDeliveryStatus.FAILED,
        attempts: attemptNumber,
        lastAttemptAt: new Date(),
        responseStatusCode: error.response?.status,
        responseBody: errorMessage.substring(0, 1000),
      });

      logger.error('Webhook delivery failed after max retries', {
        deliveryId,
        eventId,
        attempts: attemptNumber,
        maxRetries,
      });

      return; // Don't retry
    }

    // Calculate retry delay using custom backoff
    const backoffSeconds = retryConfig?.backoff_seconds ||
      env.webhook.retryBackoff || [60, 300, 900];

    // Get delay for current attempt (0-indexed)
    const delaySeconds =
      backoffSeconds[attemptNumber - 1] || backoffSeconds[backoffSeconds.length - 1];

    const delayMs = delaySeconds * 1000;

    logger.info('Scheduling webhook retry', {
      deliveryId,
      eventId,
      nextAttempt: attemptNumber + 1,
      delaySeconds,
    });

    // Update delivery record
    await webhookDeliveryRepo.updateStatus(existingDelivery?.id || deliveryId, {
      status: WebhookDeliveryStatus.RETRYING,
      attempts: attemptNumber,
      lastAttemptAt: new Date(),
      responseStatusCode: error.response?.status,
      responseBody: errorMessage.substring(0, 1000),
    });

    // Schedule retry with custom delay
    await webhookQueue.add(
      'deliver-webhook',
      {
        ...job.data,
        attemptNumber: attemptNumber + 1,
      },
      {
        jobId: `${eventId}-${webhookConfigId}:attempt:${attemptNumber + 1}`,
        delay: delayMs, // Custom delay based on backoff config
        attempts: 1, // No automatic BullMQ retries
      }
    );

    logger.debug('Webhook retry scheduled', {
      eventId,
      webhookConfigId,
      nextAttempt: attemptNumber + 1,
      delayMs,
    });

    // Mark current job as complete (retry scheduled separately)
    return;
  }
}

export function createWebhookWorker(): Worker {
  const worker = new Worker(CONSTANTS.QUEUE.WEBHOOK_DELIVERY, processWebhookDelivery, {
    connection: redis,
    concurrency: 5,
  });

  worker.on('completed', (job) => {
    logger.info('Webhook job completed', {
      jobId: job.id,
      eventId: job.data.eventId,
    });
  });

  worker.on('failed', (job, err) => {
    logger.error('Webhook job failed', {
      jobId: job?.id,
      eventId: job?.data?.eventId,
      error: err.message,
    });
  });

  worker.on('error', (err) => {
    logger.error('Worker error', { error: err.message });
  });

  return worker;
}
