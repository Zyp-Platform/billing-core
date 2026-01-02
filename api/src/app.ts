import type { FastifyInstance } from 'fastify';
import Fastify from 'fastify';
import 'dotenv/config';

// Plugins
import prismaPlugin from './plugins/prisma.js';
import corsPlugin from './plugins/cors.js';
import helmetPlugin from './plugins/helmet.js';
import rateLimitPlugin from './plugins/rate-limit.js';
import swaggerPlugin from './plugins/swagger.js';
import jobsPlugin from './plugins/jobs.js';
import { appAuth, responseHelpers, errorHandler } from '@zyp/fastify-plugins';


export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport:
        process.env.NODE_ENV === 'development'
          ? {
              target: 'pino-pretty',
              options: {
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid,hostname',
              },
            }
          : undefined,
    },
    requestIdHeader: 'x-request-id',
    requestIdLogLabel: 'requestId',
    disableRequestLogging: false,
  });

  // Global request hook for logging
  app.addHook('onRequest', async (request) => {
    request.log.info(
      {
        url: request.url,
        method: request.method,
        ip: request.ip,
      },
      'incoming request'
    );
  });

  // Global response hook for logging
  app.addHook('onResponse', async (request, reply) => {
    request.log.info(
      {
        url: request.url,
        method: request.method,
        statusCode: reply.statusCode,
        responseTime: reply.elapsedTime,
      },
      'request completed'
    );
  });

  // Register core plugins
  await app.register(prismaPlugin);
  await app.register(corsPlugin);
  await app.register(helmetPlugin);
  await app.register(rateLimitPlugin);
  await app.register(swaggerPlugin);
  await app.register(jobsPlugin);
  await app.register(responseHelpers); // Response helpers - MUST be before errorHandler
  await app.register(errorHandler);    // Global error handler - MUST be after responseHelpers
  await app.register(appAuth);         // Auth via x-user-id header

  // Register API routes
  await app.register(import('./routes/balance.js'), { prefix: '/api/balances' });
  await app.register(import('./routes/transactions.js'), { prefix: '/api/transactions' });
  await app.register(import('./routes/credit-limits.js'), { prefix: '/api/credit-limits' });
  await app.register(import('./routes/admin.js'), { prefix: '/api/admin' });
  await app.register(import('./routes/webhooks.js'), { prefix: '/api/webhooks' });

  // Health check route (inline for now)
  app.get('/health', async () => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'user-credit-api',
    };
  });

  return app;
}
