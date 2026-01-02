import fp from 'fastify-plugin';
import { prisma } from '../database/index.js';
import type { PrismaClient } from '../../prisma/generated/client/index.js';
import type { FastifyInstance, FastifyPluginAsync } from 'fastify';

const prismaPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Connect to database
  await prisma.$connect();
  fastify.log.info('Prisma connected to database');

  // Decorate Fastify instance with Prisma client
  fastify.decorate('prisma', prisma);

  // Graceful shutdown - disconnect on server close
  fastify.addHook('onClose', async (instance) => {
    instance.log.info('Disconnecting Prisma client');
    await prisma.$disconnect();
  });
};

export default fp(prismaPlugin, {
  name: 'prisma-plugin',
  fastify: '5.x',
});

// Type augmentation for Fastify
declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}
