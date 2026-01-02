import fp from 'fastify-plugin';
import helmet from '@fastify/helmet';
import type { FastifyPluginAsync } from 'fastify';

const helmetPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    // Allow embedding in iframes for Swagger UI
    frameguard: {
      action: 'sameorigin',
    },
  });

  fastify.log.info('Helmet security plugin registered');
};

export default fp(helmetPlugin, {
  name: 'helmet-plugin',
  fastify: '5.x',
});
