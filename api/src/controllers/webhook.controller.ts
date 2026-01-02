/**
 * Webhook Controller
 * HTTP request handlers for webhook operations
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import { randomBytes } from 'crypto';
import type { WebhookService } from '../services/webhook.service.js';
import { registerWebhookSchemaZod, updateWebhookSchemaZod } from '../schemas/webhook.js';
import { formatValidationError } from '../utils/validation.js';

export class WebhookController {
  constructor(private service: WebhookService) {}

  /**
   * GET /api/webhooks - List webhooks
   */
  async listWebhooks(
    request: FastifyRequest<{
      Querystring: { page?: number; pageSize?: number };
    }>,
    reply: FastifyReply
  ) {
    try {
      const result = await this.service.listWebhooks(request.query);

      return reply.send({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to list webhooks');
      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to list webhooks',
      });
    }
  }

  /**
   * POST /api/webhooks - Create webhook
   */
  async createWebhook(request: FastifyRequest<{ Body: unknown }>, reply: FastifyReply) {
    try {
      // Validate request body
      const validation = registerWebhookSchemaZod.safeParse(request.body);
      if (!validation.success) {
        return reply.code(400).send(formatValidationError(validation.error));
      }

      // Generate a secure secret key server-side
      const secretKey = randomBytes(32).toString('hex');

      const webhook = await this.service.createWebhook({
        url: validation.data.url,
        secretKey,
        events: validation.data.events,
        isActive: validation.data.isActive ?? true,
      });

      return reply.code(201).send({
        success: true,
        data: webhook,
        message: 'Webhook created successfully',
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to create webhook');

      const message = error instanceof Error ? error.message : 'Failed to create webhook';

      if (message.includes('Invalid')) {
        return reply.code(400).send({
          success: false,
          error: 'VALIDATION_ERROR',
          message,
        });
      }

      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message,
      });
    }
  }

  /**
   * GET /api/webhooks/:id - Get webhook
   */
  async getWebhook(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const webhook = await this.service.getWebhook(request.params.id);

      return reply.send({
        success: true,
        data: webhook,
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to get webhook');

      const message = error instanceof Error ? error.message : 'Failed to get webhook';

      if (message.includes('not found')) {
        return reply.code(404).send({
          success: false,
          error: 'WEBHOOK_NOT_FOUND',
          message,
        });
      }

      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message,
      });
    }
  }

  /**
   * PUT /api/webhooks/:id - Update webhook
   */
  async updateWebhook(
    request: FastifyRequest<{ Params: { id: string }; Body: unknown }>,
    reply: FastifyReply
  ) {
    try {
      // Validate request body
      const validation = updateWebhookSchemaZod.safeParse(request.body);
      if (!validation.success) {
        return reply.code(400).send(formatValidationError(validation.error));
      }

      const webhook = await this.service.updateWebhook(request.params.id, validation.data);

      return reply.send({
        success: true,
        data: webhook,
        message: 'Webhook updated successfully',
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to update webhook');

      const message = error instanceof Error ? error.message : 'Failed to update webhook';

      if (message.includes('not found')) {
        return reply.code(404).send({
          success: false,
          error: 'WEBHOOK_NOT_FOUND',
          message,
        });
      }

      if (message.includes('Invalid')) {
        return reply.code(400).send({
          success: false,
          error: 'VALIDATION_ERROR',
          message,
        });
      }

      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message,
      });
    }
  }

  /**
   * DELETE /api/webhooks/:id - Delete webhook
   */
  async deleteWebhook(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      await this.service.deleteWebhook(request.params.id);

      return reply.send({
        success: true,
        message: 'Webhook deleted successfully',
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to delete webhook');
      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to delete webhook',
      });
    }
  }

  /**
   * POST /api/webhooks/:id/test - Test webhook
   */
  async testWebhook(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const result = await this.service.testWebhook(request.params.id);

      return reply.send({
        success: true,
        data: result,
        message: 'Test webhook event sent',
      });
    } catch (error) {
      request.log.error({ err: error }, 'Failed to test webhook');

      const message = error instanceof Error ? error.message : 'Failed to test webhook';

      if (message.includes('not found')) {
        return reply.code(404).send({
          success: false,
          error: 'WEBHOOK_NOT_FOUND',
          message,
        });
      }

      return reply.code(500).send({
        success: false,
        error: 'INTERNAL_ERROR',
        message,
      });
    }
  }
}
