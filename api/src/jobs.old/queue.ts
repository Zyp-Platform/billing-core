import type { QueueOptions } from 'bullmq';
import { Queue } from 'bullmq';
import redis from '../config/redis.js';
import { CONSTANTS } from '../config/constants.js';
import { env } from '../config/env.js';

const queueOptions: QueueOptions = {
  connection: redis,
  defaultJobOptions: {
    attempts: env.webhook.maxRetries + 1,
    backoff: {
      type: 'exponential',
      delay: 60000, // 1 minute
    },
    removeOnComplete: {
      age: 86400, // Keep completed jobs for 24 hours
      count: 1000,
    },
    removeOnFail: {
      age: 604800, // Keep failed jobs for 7 days
    },
  },
};

export const webhookQueue = new Queue(CONSTANTS.QUEUE.WEBHOOK_DELIVERY, queueOptions);
