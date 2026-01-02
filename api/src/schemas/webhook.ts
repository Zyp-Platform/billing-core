/**
 * Webhook Schema Definitions
 * TypeBox schemas for OpenAPI documentation
 * Zod schemas for runtime validation
 */

import type { Static } from '@sinclair/typebox';
import { Type } from '@sinclair/typebox';
import { z } from 'zod';

// Webhook Config Schema
export const WebhookConfigSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  url: Type.String({ format: 'uri', maxLength: 2048 }),
  secretKey: Type.String(),
  events: Type.Array(Type.String()),
  isActive: Type.Boolean(),
  retryConfig: Type.Optional(
    Type.Object({
      maxRetries: Type.Integer({ minimum: 0, maximum: 10 }),
      retryDelayMs: Type.Integer({ minimum: 1000, maximum: 300000 }),
    })
  ),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
});

// Create Webhook Config Request
export const CreateWebhookConfigSchema = Type.Object({
  url: Type.String({ format: 'uri', maxLength: 2048 }),
  secretKey: Type.String({ minLength: 16, maxLength: 255 }),
  events: Type.Array(Type.String({ minLength: 1 })),
  isActive: Type.Optional(Type.Boolean()),
  retryConfig: Type.Optional(
    Type.Object({
      maxRetries: Type.Integer({ minimum: 0, maximum: 10 }),
      retryDelayMs: Type.Integer({ minimum: 1000, maximum: 300000 }),
    })
  ),
});

// Update Webhook Config Request
export const UpdateWebhookConfigSchema = Type.Object({
  url: Type.Optional(Type.String({ format: 'uri', maxLength: 2048 })),
  secretKey: Type.Optional(Type.String({ minLength: 16, maxLength: 255 })),
  events: Type.Optional(Type.Array(Type.String())),
  isActive: Type.Optional(Type.Boolean()),
  retryConfig: Type.Optional(
    Type.Object({
      maxRetries: Type.Integer({ minimum: 0, maximum: 10 }),
      retryDelayMs: Type.Integer({ minimum: 1000, maximum: 300000 }),
    })
  ),
});

// Type exports
export type WebhookConfig = Static<typeof WebhookConfigSchema>;
export type CreateWebhookConfig = Static<typeof CreateWebhookConfigSchema>;
export type UpdateWebhookConfig = Static<typeof UpdateWebhookConfigSchema>;

// ============================================================================
// Zod Schemas (for runtime validation)
// ============================================================================

/**
 * Retry config schema (Zod)
 */
const retryConfigZod = z.object({
  maxRetries: z.number().int().min(0).max(10),
  retryDelayMs: z.number().int().min(1000).max(300000),
}).optional();

/**
 * Register Webhook Request Schema (Zod)
 */
export const registerWebhookSchemaZod = z.object({
  url: z.string().url().max(2048),
  secretKey: z.string().min(16).max(255),
  events: z.array(z.string().min(1)),
  isActive: z.boolean().optional(),
  retryConfig: retryConfigZod,
});

/**
 * Update Webhook Request Schema (Zod)
 */
export const updateWebhookSchemaZod = z.object({
  url: z.string().url().max(2048).optional(),
  secretKey: z.string().min(16).max(255).optional(),
  events: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
  retryConfig: retryConfigZod,
});

export type RegisterWebhookZod = z.infer<typeof registerWebhookSchemaZod>;
export type UpdateWebhookZod = z.infer<typeof updateWebhookSchemaZod>;
