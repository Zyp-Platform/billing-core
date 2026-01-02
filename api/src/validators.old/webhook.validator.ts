import { z } from 'zod';
import { EventType } from '../types/enums.js';

const EventTypeEnum = z.nativeEnum(EventType);

export const createWebhookSchema = z.object({
  url: z.string().url('Invalid URL format').max(2048, 'URL too long'),

  secret_key: z.string().min(1, 'Secret key is required').max(255, 'Secret key too long'),

  events: z
    .array(EventTypeEnum)
    .min(1, 'At least one event type must be specified')
    .refine((events) => new Set(events).size === events.length, {
      message: 'Duplicate event types are not allowed',
    }),

  retry_config: z
    .object({
      max_retries: z.number().int().min(0).max(10),
      backoff_seconds: z.array(z.number().int().positive()).min(1),
    })
    .optional(),
});
