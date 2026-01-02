/**
 * Credit Limit Schema Definitions
 * TypeBox schemas for OpenAPI documentation
 * Zod schemas for runtime validation
 */

import type { Static } from '@sinclair/typebox';
import { Type } from '@sinclair/typebox';
import { z } from 'zod';

// Credit Limit History Entry
export const CreditLimitHistorySchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  userId: Type.String(),
  previousLimit: Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' }),
  newLimit: Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' }),
  performedByAdminId: Type.String(),
  reason: Type.Optional(Type.String()),
  createdAt: Type.String({ format: 'date-time' }),
});

// Set Credit Limit Request
export const SetCreditLimitSchema = Type.Object({
  creditLimit: Type.String({ pattern: '^\\d+(\\.\\d{1,2})?$' }),
  performedByAdminId: Type.String({ minLength: 1 }),
  reason: Type.Optional(Type.String({ maxLength: 1000 })),
});

// Credit Limit Response
export const CreditLimitResponseSchema = Type.Object({
  userId: Type.String(),
  creditLimit: Type.String(),
  updatedAt: Type.String({ format: 'date-time' }),
});

// Type exports
export type CreditLimitHistory = Static<typeof CreditLimitHistorySchema>;
export type SetCreditLimit = Static<typeof SetCreditLimitSchema>;
export type CreditLimitResponse = Static<typeof CreditLimitResponseSchema>;

// ============================================================================
// Zod Schemas (for runtime validation)
// ============================================================================

/**
 * Set Credit Limit Request Schema (Zod)
 */
export const setCreditLimitSchemaZod = z.object({
  creditLimit: z.string().regex(/^\d+(\.\d{1,2})?$/),
  performedByAdminId: z.string().min(1),
  reason: z.string().max(1000).optional(),
});

export type SetCreditLimitZod = z.infer<typeof setCreditLimitSchemaZod>;
