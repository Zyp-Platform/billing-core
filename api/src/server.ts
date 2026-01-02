import { buildApp } from './app.js';

async function start() {
  try {
    const app = await buildApp();

    const port = parseInt(process.env.PORT || '3002', 10);
    const host = process.env.HOST || '0.0.0.0';

    await app.listen({ port, host });

    app.log.info(`
🚀 Credit System API ready at http://${host}:${port}
📊 Health: http://${host}:${port}/health
📚 Docs: http://${host}:${port}/docs
    `);

    // Graceful shutdown handlers
    const signals = ['SIGINT', 'SIGTERM'];

    signals.forEach((signal) => {
      process.on(signal, async () => {
        app.log.info(`${signal} received, shutting down gracefully`);

        try {
          await app.close();
          app.log.info('Server closed successfully');
          process.exit(0);
        } catch (error) {
          app.log.error({ err: error }, 'Error during shutdown');
          process.exit(1);
        }
      });
    });

    // Handle uncaught errors
    process.on('uncaughtException', (error) => {
      app.log.error({ err: error }, 'Uncaught exception');
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      app.log.error({ promise, reason }, 'Unhandled rejection');
      process.exit(1);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Only start server if this file is being run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  start();
}

export { start };
