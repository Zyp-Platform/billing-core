import fp from 'fastify-plugin';
import { Queue } from 'bullmq';
import type { Redis as RedisType } from 'ioredis';
import Redis from 'ioredis';
import type { FastifyInstance, FastifyPluginAsync } from 'fastify';

type RedisClient = RedisType;

const jobsPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Create Redis connection for BullMQ
  const RedisConstructor = Redis as unknown as new (options: {
    host: string;
    port: number;
    maxRetriesPerRequest: null;
    enableReadyCheck: boolean;
  }) => RedisClient;

  const redis: RedisClient = new RedisConstructor({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    maxRetriesPerRequest: null, // Required for BullMQ
    enableReadyCheck: false,
  });

  // Test Redis connection
  try {
    await redis.ping();
    fastify.log.info('Redis connected for job queue');
  } catch (error) {
    fastify.log.error({ err: error }, 'Redis connection failed');
    throw error;
  }

  // Create BullMQ queues
  const webhookQueue = new Queue('webhook-delivery', {
    connection: redis,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000, // 5 seconds initial delay
      },
      removeOnComplete: {
        count: 100, // Keep last 100 completed jobs
        age: 24 * 3600, // Keep for 24 hours
      },
      removeOnFail: {
        count: 500, // Keep last 500 failed jobs
        age: 7 * 24 * 3600, // Keep for 7 days
      },
    },
  });

  // Decorate Fastify instance with queues and redis
  fastify.decorate('queues', {
    webhookQueue,
  });

  fastify.decorate('redis', redis);

  // Graceful shutdown
  fastify.addHook('onClose', async (instance) => {
    instance.log.info('Closing job queues and Redis connection');
    await webhookQueue.close();
    await redis.quit();
  });

  fastify.log.info('Job queue plugin registered');
};

export default fp(jobsPlugin, {
  name: 'jobs-plugin',
  fastify: '5.x',
});

// Type augmentation for Fastify
declare module 'fastify' {
  interface FastifyInstance {
    queues: {
      webhookQueue: Queue;
    };
    redis: RedisClient;
  }
}
