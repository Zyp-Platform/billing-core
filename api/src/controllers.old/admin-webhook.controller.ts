import type { Request, Response, NextFunction } from 'express';
import type { WebhookService } from '../services/webhook.service.js';
import type { WebhookConfigResponse } from '../types/api.js';

export class AdminWebhookController {
  constructor(private webhookService: WebhookService) {}

  async createWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const body = req.body;

      const webhook = await this.webhookService.createWebhook({
        url: body.url,
        secretKey: body.secret_key,
        events: body.events,
        retryConfig: body.retry_config,
      });

      const response: WebhookConfigResponse = {
        webhook_id: webhook.id,
        url: webhook.url,
        events: webhook.events,
        is_active: webhook.is_active,
        created_at: webhook.created_at.toISOString(),
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async listWebhooks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const webhooks = await this.webhookService.listWebhooks();

      const response = {
        webhooks: webhooks.map((w) => ({
          webhook_id: w.id,
          url: w.url,
          events: w.events,
          is_active: w.is_active,
          created_at: w.created_at.toISOString(),
        })),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { webhookId } = req.params;

      await this.webhookService.deleteWebhook(webhookId);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}
