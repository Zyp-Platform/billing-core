import { createWebhookWorker } from './jobs/webhook-delivery.job.js';
import { PrismaClient } from '../prisma/generated/client/index.js';

const prisma = new PrismaClient();

async function startWorker() {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('Database connected successfully');

    // Start webhook worker
    const worker = createWebhookWorker();

    console.log('Webhook worker started successfully');

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      console.log(`${signal} received, shutting down worker gracefully`);

      try {
        await worker.close();
        console.log('Worker closed');

        await prisma.$disconnect();
        console.log('Database connection closed');

        process.exit(0);
      } catch (error) {
        console.error('Error during shutdown', error);
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    console.error('Failed to start worker', error);
    process.exit(1);
  }
}

startWorker();
