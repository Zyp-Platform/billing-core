/**
 * Transaction Schema Definitions
 * TypeBox schemas for OpenAPI documentation
 * Zod schemas for runtime validation
 */

import type { Static } from '@sinclair/typebox';
import { Type } from '@sinclair/typebox';
import { z } from 'zod';

// Transaction Types Enum
export const TransactionTypeEnum = Type.Union([
  Type.Literal('CREDIT'),
  Type.Literal('DEBIT'),
  Type.Literal('ADJUSTMENT'),
  Type.Literal('REFUND'),
  Type.Literal('PURCHASE'),
]);

// Base Transaction Schema
export const TransactionSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  idempotencyKey: Type.String({ minLength: 1 }),
  userId: Type.String({ minLength: 1 }),
  transactionType: TransactionTypeEnum,
  amount: Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' }),
  balanceBefore: Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' }),
  balanceAfter: Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' }),
  referenceId: Type.Optional(Type.String()),
  performedByAdminId: Type.Optional(Type.String()),
  note: Type.Optional(Type.String()),
  createdAt: Type.String({ format: 'date-time' }),
});

// Create Transaction Request
export const CreateTransactionSchema = Type.Object({
  idempotencyKey: Type.String({ minLength: 1, maxLength: 255 }),
  userId: Type.String({ minLength: 1 }),
  transactionType: TransactionTypeEnum,
  amount: Type.String({ pattern: '^-?\\d+(\\.\\d{1,2})?$' }),
  referenceId: Type.Optional(Type.String({ maxLength: 255 })),
  performedByAdminId: Type.Optional(Type.String({ maxLength: 255 })),
  note: Type.Optional(Type.String({ maxLength: 1000 })),
});

// List Transactions Query Parameters
export const ListTransactionsQuerySchema = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1 })),
  pageSize: Type.Optional(Type.Integer({ minimum: 1, maximum: 100 })),
  userId: Type.Optional(Type.String()),
  transactionType: Type.Optional(TransactionTypeEnum),
  startDate: Type.Optional(Type.String({ format: 'date-time' })),
  endDate: Type.Optional(Type.String({ format: 'date-time' })),
  sortOrder: Type.Optional(Type.Union([Type.Literal('asc'), Type.Literal('desc')])),
});

// Pagination Response Schema
export const PaginationSchema = Type.Object({
  page: Type.Integer(),
  pageSize: Type.Integer(),
  total: Type.Integer(),
  totalPages: Type.Integer(),
});

// Get Transaction Response
export const GetTransactionResponseSchema = Type.Object({
  success: Type.Boolean(),
  data: TransactionSchema,
});

// List Transactions Response
export const ListTransactionsResponseSchema = Type.Object({
  success: Type.Boolean(),
  data: Type.Array(TransactionSchema),
  pagination: PaginationSchema,
});

// Error Response
export const ErrorResponseSchema = Type.Object({
  success: Type.Literal(false),
  error: Type.String(),
  message: Type.String(),
  details: Type.Optional(Type.Unknown()),
});

// Type exports
export type Transaction = Static<typeof TransactionSchema>;
export type CreateTransaction = Static<typeof CreateTransactionSchema>;
export type ListTransactionsQuery = Static<typeof ListTransactionsQuerySchema>;
export type Pagination = Static<typeof PaginationSchema>;
export type GetTransactionResponse = Static<typeof GetTransactionResponseSchema>;
export type ListTransactionsResponse = Static<typeof ListTransactionsResponseSchema>;
export type ErrorResponse = Static<typeof ErrorResponseSchema>;

// ============================================================================
// Zod Schemas (for runtime validation)
// ============================================================================

/**
 * Transaction type enum (Zod)
 */
export const transactionTypeZod = z.enum(['CREDIT', 'DEBIT', 'ADJUSTMENT', 'REFUND', 'PURCHASE']);

/**
 * Create Transaction Request Schema (Zod)
 */
export const createTransactionSchemaZod = z.object({
  idempotencyKey: z.string().min(1).max(255),
  userId: z.string().min(1),
  transactionType: transactionTypeZod,
  amount: z.string().regex(/^-?\d+(\.\d{1,2})?$/),
  referenceId: z.string().max(255).optional(),
  performedByAdminId: z.string().max(255).optional(),
  note: z.string().max(1000).optional(),
});

export type CreateTransactionZod = z.infer<typeof createTransactionSchemaZod>;
