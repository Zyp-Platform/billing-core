import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import type { FastifyPluginAsync } from 'fastify';

const swaggerPlugin: FastifyPluginAsync = async (fastify) => {
  // Register Swagger schema generator
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'Credit System API',
        description: 'User credit balance and transaction management system',
        version: '2.0.0',
        contact: {
          name: 'ZYP Platform',
          email: 'support@zyp.com',
        },
      },
      servers: [
        {
          url: `http://localhost:${process.env.PORT || 3002}`,
          description: 'Development server',
        },
      ],
      tags: [
        { name: 'health', description: 'Health check endpoints' },
        { name: 'balance', description: 'User balance operations' },
        { name: 'transactions', description: 'Transaction management' },
        { name: 'credit-limits', description: 'Credit limit configuration' },
        { name: 'webhooks', description: 'Webhook configuration' },
        { name: 'admin', description: 'Administrative operations' },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'JWT token from user-core-api authentication',
          },
        },
      },
      security: [{ bearerAuth: [] }],
    },
  });

  // Register Swagger UI
  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
      displayRequestDuration: true,
      filter: true,
    },
    staticCSP: true,
    transformStaticCSP: (header) => header,
    transformSpecification: (swaggerObject) => swaggerObject,
    transformSpecificationClone: true,
  });

  fastify.log.info('Swagger documentation registered at /docs');
};

export default fp(swaggerPlugin, {
  name: 'swagger-plugin',
  fastify: '5.x',
});
