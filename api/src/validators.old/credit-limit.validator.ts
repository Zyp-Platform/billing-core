import { z } from 'zod';

export const setCreditLimitSchema = z.object({
  credit_limit: z
    .number()
    .min(0, 'Credit limit must be non-negative')
    .multipleOf(0.01, 'Credit limit can have maximum 2 decimal places')
    .max(999999999999.99, 'Credit limit exceeds maximum allowed value'),

  reason: z.string().min(1, 'Reason is required').max(1000, 'Reason too long'),

  performed_by_admin_id: z.string().min(1, 'Admin ID is required').max(255),
});

export const removeCreditLimitSchema = z.object({
  reason: z.string().min(1, 'Reason is required').max(1000, 'Reason too long'),

  performed_by_admin_id: z.string().min(1, 'Admin ID is required').max(255),

  force: z.boolean().optional(),
});
