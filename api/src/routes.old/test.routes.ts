import type { Request, Response } from 'express';
import { Router } from 'express';
import { sign } from 'jsonwebtoken';
import { env } from '../config/env.js';

const router = Router();

// Only enable test endpoints in non-production environments
if (env.nodeEnv !== 'production') {
  /**
   * @swagger
   * /v1/test/generate-token:
   *   post:
   *     summary: Generate JWT token for testing (Development/Test Only)
   *     description: Generates a valid JWT token for any user ID and role. Only available in development and test environments.
   *     tags: [Testing]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - userId
   *             properties:
   *               userId:
   *                 type: string
   *                 description: User ID to generate token for
   *                 example: user_001
   *               role:
   *                 type: string
   *                 enum: [user, admin]
   *                 default: user
   *                 description: Role for the token
   *                 example: user
   *     responses:
   *       200:
   *         description: JWT token generated successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 token:
   *                   type: string
   *                   description: JWT token
   *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   *                 expiresIn:
   *                   type: string
   *                   description: Token expiration time
   *                   example: 24h
   *       400:
   *         description: Invalid request
   *       403:
   *         description: Endpoint not available in production
   */
  router.post('/generate-token', (req: Request, res: Response) => {
    try {
      const { userId, role = 'user' } = req.body;

      if (!userId) {
        return res.status(400).json({
          error: 'INVALID_REQUEST',
          message: 'userId is required',
        });
      }

      if (role !== 'user' && role !== 'admin') {
        return res.status(400).json({
          error: 'INVALID_REQUEST',
          message: 'role must be either "user" or "admin"',
        });
      }

      // Generate JWT token using the same secret as the API
      const payload = {
        userId: userId,
        role: role,
      };
      const secret = String(env.jwt.secret);
      // @ts-expect-error - jwt types are overly strict for expiresIn
      const token = sign(payload, secret, {
        expiresIn: env.jwt.expiry || '24h',
        algorithm: 'HS256',
      });

      res.json({
        token,
        expiresIn: env.jwt.expiry || '24h',
      });
    } catch {
      res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Failed to generate token',
      });
    }
  });

  /**
   * @swagger
   * /v1/test/health:
   *   get:
   *     summary: Test endpoint health check (Development/Test Only)
   *     description: Simple health check for test endpoints
   *     tags: [Testing]
   *     responses:
   *       200:
   *         description: Test endpoints are available
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: ok
   *                 environment:
   *                   type: string
   *                   example: development
   *                 message:
   *                   type: string
   *                   example: Test endpoints are available
   */
  router.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      environment: env.nodeEnv,
      message: 'Test endpoints are available',
    });
  });
} else {
  // In production, return 403 for all test endpoints
  router.all('*', (req: Request, res: Response) => {
    res.status(403).json({
      error: 'FORBIDDEN',
      message: 'Test endpoints are not available in production',
    });
  });
}

export default router;
