import { z } from 'zod';
import { TransactionType } from '../types/enums.js';

const TransactionTypeEnum = z.nativeEnum(TransactionType);

export const addCreditsSchema = z.object({
  amount: z
    .number()
    .positive('Amount must be positive')
    .multipleOf(0.01, 'Amount can have maximum 2 decimal places')
    .max(999999999999.99, 'Amount exceeds maximum allowed value'),

  transaction_type: TransactionTypeEnum,

  idempotency_key: z
    .string()
    .min(1, 'Idempotency key is required')
    .max(255, 'Idempotency key too long')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Idempotency key contains invalid characters'),

  reference_id: z.string().max(255).optional(),

  note: z.string().max(1000).optional(),

  performed_by_admin_id: z.string().min(1, 'Admin ID is required').max(255),
});

export const removeCreditsSchema = addCreditsSchema;

export const createPurchaseSchema = z.object({
  amount: z
    .number()
    .positive('Amount must be positive')
    .multipleOf(0.01, 'Amount can have maximum 2 decimal places')
    .max(999999999999.99, 'Amount exceeds maximum allowed value'),

  idempotency_key: z
    .string()
    .min(1, 'Idempotency key is required')
    .max(255, 'Idempotency key too long')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Idempotency key contains invalid characters'),

  reference_id: z.string().max(255).optional(),

  note: z.string().max(1000).optional(),
});

export const transactionQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1).optional(),
  limit: z.coerce.number().int().positive().max(100).default(50).optional(),
  transaction_type: TransactionTypeEnum.optional(),
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
  reference_id: z.string().optional(),
});
