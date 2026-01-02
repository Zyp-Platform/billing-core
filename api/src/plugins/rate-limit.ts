import fp from 'fastify-plugin';
import rateLimit from '@fastify/rate-limit';
import type { FastifyPluginAsync } from 'fastify';

const rateLimitPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(rateLimit, {
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    timeWindow: process.env.RATE_LIMIT_WINDOW || '15 minutes',
    cache: 10000, // Maximum number of cached clients
    allowList: (req) => {
      // Allow health checks and internal requests
      return req.url === '/health' || req.url === '/docs';
    },
    skipOnError: true, // Don't rate limit if Redis is down
    keyGenerator: (req) => {
      // Use IP address as key
      return req.ip;
    },
    errorResponseBuilder: () => {
      return {
        success: false,
        error: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests, please try again later.',
      };
    },
  });

  fastify.log.info('Rate limit plugin registered');
};

export default fp(rateLimitPlugin, {
  name: 'rate-limit-plugin',
  fastify: '5.x',
});
