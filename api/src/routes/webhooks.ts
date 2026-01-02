/**
 * Webhook Routes
 * Fastify routes for webhook management
 */

import type { FastifyInstance } from 'fastify';
import { WebhookController } from '../controllers/webhook.controller.js';
import { WebhookService } from '../services/webhook.service.js';

export default async function webhookRoutes(fastify: FastifyInstance) {
  // Initialize service and controller
  const service = new WebhookService(fastify.prisma);
  const controller = new WebhookController(service);

  // GET /api/webhooks - List webhooks
  fastify.get<{
    Querystring: { page?: number; pageSize?: number };
  }>(
    '/',
    {
      schema: {
        tags: ['webhooks'],
        querystring: {
          type: 'object',
          properties: {
            page: { type: 'integer', minimum: 1 },
            pageSize: { type: 'integer', minimum: 1, maximum: 100 },
          },
        },
      },
    },
    async (request, reply) => controller.listWebhooks(request, reply)
  );

  // POST /api/webhooks - Create webhook
  fastify.post<{ Body: unknown }>(
    '/',
    {
      schema: {
        tags: ['webhooks'],
        body: {
          type: 'object',
          required: ['url', 'userId', 'events'],
          properties: {
            url: { type: 'string', format: 'uri' },
            userId: { type: 'string', minLength: 1 },
            events: { type: 'array', items: { type: 'string' }, minItems: 1 },
            isActive: { type: 'boolean' },
          },
        },
        response: {
          201: {
            type: 'object',
            properties: {
              success: { type: 'boolean' },
              data: { type: 'object' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => controller.createWebhook(request, reply)
  );

  // GET /api/webhooks/:id - Get webhook by ID
  fastify.get<{ Params: { id: string } }>(
    '/:id',
    {
      schema: {
        tags: ['webhooks'],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
      },
    },
    (request, reply) => controller.getWebhook(request, reply)
  );

  // PUT /api/webhooks/:id - Update webhook
  fastify.put<{ Params: { id: string }; Body: unknown }>(
    '/:id',
    {
      schema: {
        tags: ['webhooks'],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
        body: {
          type: 'object',
          properties: {
            url: { type: 'string', format: 'uri' },
            events: { type: 'array', items: { type: 'string' }, minItems: 1 },
            isActive: { type: 'boolean' },
          },
        },
      },
    },
    async (request, reply) => controller.updateWebhook(request, reply)
  );

  // DELETE /api/webhooks/:id - Delete webhook
  fastify.delete<{ Params: { id: string } }>(
    '/:id',
    {
      schema: {
        tags: ['webhooks'],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
      },
    },
    (request, reply) => controller.deleteWebhook(request, reply)
  );

  // POST /api/webhooks/:id/test - Test webhook
  fastify.post<{ Params: { id: string } }>(
    '/:id/test',
    {
      schema: {
        tags: ['webhooks'],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
      },
    },
    (request, reply) => controller.testWebhook(request, reply)
  );
}
