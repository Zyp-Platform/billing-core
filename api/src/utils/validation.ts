/**
 * Validation Utilities
 * Helper functions for Zod validation in controllers
 */

import type { ZodSchema} from 'zod';
import { ZodError } from 'zod';
import type { FastifyReply } from 'fastify';

export interface ValidationError {
  success: false;
  error: string;
  message: string;
  details?: Record<string, unknown>;
}

/**
 * Validate data against a Zod schema
 * Returns validation result or sends error response
 */
export async function validateRequest<T>(
  data: unknown,
  schema: ZodSchema,
  reply?: FastifyReply
): Promise<{ success: true; data: T } | { success: false; error: ZodError }> {
  try {
    const validated = await schema.parseAsync(data);
    return { success: true, data: validated as T };
  } catch (error) {
    if (error instanceof ZodError && reply) {
      reply.code(400).send({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: error.format(),
      });
    }
    return { success: false, error: error as ZodError };
  }
}

/**
 * Safe parse with error formatting
 */
export function formatValidationError(error: ZodError): ValidationError {
  return {
    success: false,
    error: 'VALIDATION_ERROR',
    message: 'Validation failed',
    details: error.format(),
  };
}

/**
 * Wrap validation and error handling for controllers
 */
export function withValidation<T>(schema: ZodSchema) {
  return async (data: unknown): Promise<T | null> => {
    try {
      return (await schema.parseAsync(data)) as T;
    } catch (error) {
      if (error instanceof ZodError) {
        throw {
          statusCode: 400,
          error: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: error.format(),
        };
      }
      throw error;
    }
  };
}
