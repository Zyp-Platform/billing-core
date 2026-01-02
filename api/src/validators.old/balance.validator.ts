import { z } from 'zod';

export const initializeBalanceSchema = z.object({
  initial_balance: z
    .number()
    .nonnegative('Initial balance must be non-negative')
    .multipleOf(0.01, 'Initial balance can have maximum 2 decimal places')
    .max(999999999999.99, 'Initial balance exceeds maximum allowed value'),

  idempotency_key: z
    .string()
    .min(1, 'Idempotency key is required')
    .max(255, 'Idempotency key too long')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Idempotency key contains invalid characters'),

  performed_by_admin_id: z.string().min(1, 'Admin ID is required').max(255),
});
