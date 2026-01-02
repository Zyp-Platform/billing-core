/**
 * Balance Schema Definitions
 * TypeBox schemas for OpenAPI documentation
 * Zod schemas for runtime validation
 */

import type { Static } from '@sinclair/typebox';
import { Type } from '@sinclair/typebox';
import { z } from 'zod';

// Base Balance Schema
export const BalanceSchema = Type.Object({
  userId: Type.String({ minLength: 1 }),
  balance: Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' }),
  creditLimit: Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' }),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
  version: Type.Integer({ minimum: 1 }),
});

// Create Balance Request (Admin only)
export const CreateBalanceSchema = Type.Object({
  userId: Type.String({ minLength: 1 }),
  balance: Type.Optional(Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' })),
  creditLimit: Type.Optional(Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' })),
});

// Update Balance Request (Admin only)
export const UpdateBalanceSchema = Type.Object({
  balance: Type.Optional(Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' })),
  creditLimit: Type.Optional(Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' })),
});

// Get Balance Response
export const GetBalanceResponseSchema = Type.Object({
  success: Type.Boolean(),
  data: BalanceSchema,
});

// Error Response
export const ErrorResponseSchema = Type.Object({
  success: Type.Literal(false),
  error: Type.String(),
  message: Type.String(),
  details: Type.Optional(Type.Unknown()),
});

// Type exports
export type Balance = Static<typeof BalanceSchema>;
export type CreateBalance = Static<typeof CreateBalanceSchema>;
export type UpdateBalance = Static<typeof UpdateBalanceSchema>;
export type GetBalanceResponse = Static<typeof GetBalanceResponseSchema>;
export type ErrorResponse = Static<typeof ErrorResponseSchema>;

// ============================================================================
// Zod Schemas (for runtime validation)
// ============================================================================

/**
 * Create Balance Request Schema (Zod)
 */
export const createBalanceSchemaZod = z.object({
  userId: z.string().min(1),
  balance: z.string().regex(/^-?\d+(\.\d{1,2})?$/).optional(),
  creditLimit: z.string().regex(/^-?\d+(\.\d{1,2})?$/).optional(),
});

/**
 * Update Balance Request Schema (Zod)
 */
export const updateBalanceSchemaZod = z.object({
  balance: z.string().regex(/^-?\d+(\.\d{1,2})?$/).optional(),
  creditLimit: z.string().regex(/^-?\d+(\.\d{1,2})?$/).optional(),
});

export type CreateBalanceZod = z.infer<typeof createBalanceSchemaZod>;
export type UpdateBalanceZod = z.infer<typeof updateBalanceSchemaZod>;
