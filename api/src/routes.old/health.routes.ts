import { Router } from 'express';
import { HealthChecker, HealthStatus } from '../health/health-checker.js';
import db from '../config/database.js';
import { redis } from '../config/redis.js';

const router = Router();
const healthChecker = new HealthChecker(db, redis);

/**
 * Liveness probe - Kubernetes/Docker health check
 * Fast check, no dependencies
 */
router.get('/health/live', async (req, res) => {
  try {
    const result = await healthChecker.checkLiveness();
    res.status(200).json(result);
  } catch {
    res.status(503).json({ status: 'unhealthy' });
  }
});

/**
 * Readiness probe - Full dependency check
 * Returns 503 if not ready to serve traffic
 */
router.get('/health/ready', async (req, res) => {
  try {
    const result = await healthChecker.checkReadiness();

    // Return 503 if unhealthy (database down)
    // Return 200 if healthy or degraded (can still serve requests)
    const statusCode = result.status === HealthStatus.UNHEALTHY ? 503 : 200;

    res.status(statusCode).json(result);
  } catch (error: any) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

/**
 * Legacy health endpoint - redirects to readiness
 */
router.get('/health', async (req, res) => {
  try {
    const result = await healthChecker.checkReadiness();
    const statusCode = result.status === HealthStatus.UNHEALTHY ? 503 : 200;
    res.status(statusCode).json(result);
  } catch (error: any) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;
