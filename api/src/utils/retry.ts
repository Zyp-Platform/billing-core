import { ConcurrencyError } from './errors.js';
import logger from './logger.js';

export interface RetryOptions {
  maxRetries: number;
  baseDelayMs: number;
  maxDelayMs: number;
  jitterMs: number;
  onRetry?: (attempt: number, error: Error) => void;
}

const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  maxRetries: 3,
  baseDelayMs: 100,
  maxDelayMs: 1000,
  jitterMs: 50,
};

/**
 * Retry an operation with exponential backoff and jitter
 * Only retries on ConcurrencyError
 */
export async function withOptimisticRetry<T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  const opts = { ...DEFAULT_RETRY_OPTIONS, ...options };
  let lastError: Error;

  for (let attempt = 0; attempt < opts.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error: unknown) {
      const errorObj = error instanceof Error ? error : new Error(String(error));
      lastError = errorObj;

      // Only retry on concurrency errors
      if (!(errorObj instanceof ConcurrencyError)) {
        throw errorObj;
      }

      // Don't retry on last attempt
      if (attempt >= opts.maxRetries - 1) {
        logger.warn('Max retries exceeded for optimistic lock', {
          attempts: attempt + 1,
          error: errorObj.message,
        });
        throw errorObj;
      }

      // Calculate delay with exponential backoff and jitter
      const exponentialDelay = Math.min(opts.baseDelayMs * Math.pow(2, attempt), opts.maxDelayMs);
      const jitter = Math.random() * opts.jitterMs;
      const delayMs = exponentialDelay + jitter;

      logger.debug('Retrying after concurrency error', {
        attempt: attempt + 1,
        maxRetries: opts.maxRetries,
        delayMs: Math.round(delayMs),
      });

      // Callback for monitoring
      if (opts.onRetry) {
        opts.onRetry(attempt + 1, errorObj);
      }

      // Wait before retrying
      await sleep(delayMs);
    }
  }

  throw lastError!;
}

/**
 * Retry with custom predicate (retry condition)
 */
export async function retryWithCondition<T>(
  operation: () => Promise<T>,
  shouldRetry: (error: Error) => boolean,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  const opts = { ...DEFAULT_RETRY_OPTIONS, ...options };
  let lastError: Error;

  for (let attempt = 0; attempt < opts.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error: unknown) {
      const errorObj = error instanceof Error ? error : new Error(String(error));
      lastError = errorObj;

      // Check if we should retry this error
      if (!shouldRetry(errorObj)) {
        throw errorObj;
      }

      // Don't retry on last attempt
      if (attempt >= opts.maxRetries - 1) {
        throw errorObj;
      }

      const exponentialDelay = Math.min(opts.baseDelayMs * Math.pow(2, attempt), opts.maxDelayMs);
      const jitter = Math.random() * opts.jitterMs;
      const delayMs = exponentialDelay + jitter;

      if (opts.onRetry) {
        opts.onRetry(attempt + 1, errorObj);
      }

      await sleep(delayMs);
    }
  }

  throw lastError!;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry metrics for monitoring
 */
export class RetryMetrics {
  private static retryAttempts: Map<string, number> = new Map();
  private static retrySuccesses: Map<string, number> = new Map();
  private static retryFailures: Map<string, number> = new Map();

  static recordAttempt(operation: string): void {
    const current = this.retryAttempts.get(operation) || 0;
    this.retryAttempts.set(operation, current + 1);
  }

  static recordSuccess(operation: string): void {
    const current = this.retrySuccesses.get(operation) || 0;
    this.retrySuccesses.set(operation, current + 1);
  }

  static recordFailure(operation: string): void {
    const current = this.retryFailures.get(operation) || 0;
    this.retryFailures.set(operation, current + 1);
  }

  static getMetrics(): {
    [operation: string]: {
      attempts: number;
      successes: number;
      failures: number;
    };
  } {
    const operations = new Set([
      ...this.retryAttempts.keys(),
      ...this.retrySuccesses.keys(),
      ...this.retryFailures.keys(),
    ]);

    const metrics: Record<string, { attempts: number; successes: number; failures: number }> = {};
    operations.forEach((op) => {
      metrics[op] = {
        attempts: this.retryAttempts.get(op) || 0,
        successes: this.retrySuccesses.get(op) || 0,
        failures: this.retryFailures.get(op) || 0,
      };
    });

    return metrics;
  }

  static reset(): void {
    this.retryAttempts.clear();
    this.retrySuccesses.clear();
    this.retryFailures.clear();
  }
}
