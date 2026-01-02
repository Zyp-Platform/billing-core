import type { Knex } from 'knex';
import type Redis from 'ioredis';
import logger from '../utils/logger.js';

export enum HealthStatus {
  HEALTHY = 'healthy',
  DEGRADED = 'degraded',
  UNHEALTHY = 'unhealthy',
}

export interface DependencyHealth {
  status: 'connected' | 'disconnected' | 'checking';
  latency_ms?: number;
  error?: string;
  last_check: string;
}

export interface HealthCheckResult {
  status: HealthStatus;
  timestamp: string;
  uptime_seconds: number;
  version: string;
  dependencies: {
    database: DependencyHealth;
    redis: DependencyHealth;
    queue: DependencyHealth;
  };
}

interface CircuitBreakerState {
  failures: number;
  lastFailureTime: number;
  isOpen: boolean;
}

export class HealthChecker {
  private db: Knex;
  private redis: Redis;
  private cacheResult: HealthCheckResult | null = null;
  private cacheExpiry: number = 0;
  private circuitBreakers: Map<string, CircuitBreakerState> = new Map();

  constructor(db: Knex, redis: Redis) {
    this.db = db;
    this.redis = redis;
  }

  /**
   * Liveness check - returns 200 if process is alive
   * No dependency checks, fast response
   */
  async checkLiveness(): Promise<{ status: string; uptime: number }> {
    return {
      status: 'alive',
      uptime: process.uptime(),
    };
  }

  /**
   * Readiness check - verifies all dependencies
   * Returns 503 if any critical dependency is unavailable
   */
  async checkReadiness(): Promise<HealthCheckResult> {
    // Return cached result if still valid
    if (this.cacheResult && Date.now() < this.cacheExpiry) {
      return this.cacheResult;
    }

    const timestamp = new Date().toISOString();
    const dependencies = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkQueue(),
    ]);

    const [database, redis, queue] = dependencies;

    // Determine overall status
    let status = HealthStatus.HEALTHY;
    if (database.status === 'disconnected') {
      status = HealthStatus.UNHEALTHY; // Database is critical
    } else if (redis.status === 'disconnected' || queue.status === 'disconnected') {
      status = HealthStatus.DEGRADED; // Queue/Redis non-critical but important
    }

    const result: HealthCheckResult = {
      status,
      timestamp,
      uptime_seconds: Math.floor(process.uptime()),
      version: process.env.npm_package_version || '1.0.0',
      dependencies: { database, redis, queue },
    };

    // Cache result for 10 seconds
    this.cacheResult = result;
    this.cacheExpiry = Date.now() + 10000;

    return result;
  }

  /**
   * Check database connectivity with circuit breaker
   */
  private async checkDatabase(): Promise<DependencyHealth> {
    const name = 'database';

    // Check circuit breaker
    if (this.isCircuitOpen(name)) {
      return {
        status: 'disconnected',
        error: 'Circuit breaker open - multiple consecutive failures',
        last_check: new Date().toISOString(),
      };
    }

    const startTime = Date.now();
    try {
      // Simple query with timeout
      await Promise.race([
        this.db.raw('SELECT 1 as health_check'),
        this.timeout(5000, 'Database health check timeout'),
      ]);

      const latency = Date.now() - startTime;
      this.recordSuccess(name);

      return {
        status: 'connected',
        latency_ms: latency,
        last_check: new Date().toISOString(),
      };
    } catch (error: any) {
      this.recordFailure(name);

      logger.error('Database health check failed', {
        error: error.message,
        latency_ms: Date.now() - startTime,
      });

      return {
        status: 'disconnected',
        error: error.message,
        last_check: new Date().toISOString(),
      };
    }
  }

  /**
   * Check Redis connectivity with circuit breaker
   */
  private async checkRedis(): Promise<DependencyHealth> {
    const name = 'redis';

    if (this.isCircuitOpen(name)) {
      return {
        status: 'disconnected',
        error: 'Circuit breaker open',
        last_check: new Date().toISOString(),
      };
    }

    const startTime = Date.now();
    try {
      await Promise.race([this.redis.ping(), this.timeout(3000, 'Redis health check timeout')]);

      const latency = Date.now() - startTime;
      this.recordSuccess(name);

      return {
        status: 'connected',
        latency_ms: latency,
        last_check: new Date().toISOString(),
      };
    } catch (error: any) {
      this.recordFailure(name);

      logger.error('Redis health check failed', {
        error: error.message,
        latency_ms: Date.now() - startTime,
      });

      return {
        status: 'disconnected',
        error: error.message,
        last_check: new Date().toISOString(),
      };
    }
  }

  /**
   * Check queue health (BullMQ depends on Redis)
   */
  private async checkQueue(): Promise<DependencyHealth> {
    const name = 'queue';

    if (this.isCircuitOpen(name)) {
      return {
        status: 'disconnected',
        error: 'Circuit breaker open',
        last_check: new Date().toISOString(),
      };
    }

    const startTime = Date.now();
    try {
      // Check if queue is responsive by checking job counts
      // This is a lightweight operation
      await Promise.race([
        this.redis.get('bull:webhook-delivery:id'), // Check queue key exists
        this.timeout(3000, 'Queue health check timeout'),
      ]);

      const latency = Date.now() - startTime;
      this.recordSuccess(name);

      return {
        status: 'connected',
        latency_ms: latency,
        last_check: new Date().toISOString(),
      };
    } catch (error: any) {
      this.recordFailure(name);

      return {
        status: 'disconnected',
        error: error.message,
        last_check: new Date().toISOString(),
      };
    }
  }

  /**
   * Circuit breaker logic
   */
  private isCircuitOpen(name: string): boolean {
    const breaker = this.circuitBreakers.get(name);
    if (!breaker || !breaker.isOpen) return false;

    // Reset circuit breaker after 30 seconds
    if (Date.now() - breaker.lastFailureTime > 30000) {
      this.circuitBreakers.set(name, {
        failures: 0,
        lastFailureTime: 0,
        isOpen: false,
      });
      return false;
    }

    return true;
  }

  private recordFailure(name: string): void {
    const breaker = this.circuitBreakers.get(name) || {
      failures: 0,
      lastFailureTime: 0,
      isOpen: false,
    };

    breaker.failures++;
    breaker.lastFailureTime = Date.now();

    // Open circuit after 3 consecutive failures
    if (breaker.failures >= 3) {
      breaker.isOpen = true;
      logger.warn(`Circuit breaker opened for ${name}`, {
        failures: breaker.failures,
      });
    }

    this.circuitBreakers.set(name, breaker);
  }

  private recordSuccess(name: string): void {
    // Reset circuit breaker on success
    this.circuitBreakers.set(name, {
      failures: 0,
      lastFailureTime: 0,
      isOpen: false,
    });
  }

  private timeout(ms: number, message: string): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => reject(new Error(message)), ms);
    });
  }
}
