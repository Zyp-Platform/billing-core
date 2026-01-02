import { Router } from 'express';
import { createUserRoutes } from './user.routes.js';
import { createAdminRoutes } from './admin.routes.js';
import { createCreditLimitRoutes } from './credit-limit.routes.js';
import healthRoutes from './health.routes.js';
import testRoutes from './test.routes.js';
import { UserController } from '../controllers/user.controller.js';
import { AdminBalanceController } from '../controllers/admin-balance.controller.js';
import { AdminTransactionController } from '../controllers/admin-transaction.controller.js';
import { AdminWebhookController } from '../controllers/admin-webhook.controller.js';
import { CreditLimitController } from '../controllers/credit-limit.controller.js';
import { BalanceService } from '../services/balance.service.js';
import { TransactionService } from '../services/transaction.service.js';
import { EventService } from '../services/event.service.js';
import { WebhookService } from '../services/webhook.service.js';
import { IdempotencyService } from '../services/idempotency.service.js';
import { CreditLimitService } from '../services/credit-limit.service.js';
import { BalanceRepository } from '../repositories/balance.repository.js';
import { TransactionRepository } from '../repositories/transaction.repository.js';
import { EventRepository } from '../repositories/event.repository.js';
import { WebhookRepository } from '../repositories/webhook.repository.js';
import { CreditLimitRepository } from '../repositories/credit-limit.repository.js';
import { webhookQueue } from '../jobs/queue.js';

// Initialize repositories
const balanceRepo = new BalanceRepository();
const transactionRepo = new TransactionRepository();
const eventRepo = new EventRepository();
const webhookRepo = new WebhookRepository();
const creditLimitRepo = new CreditLimitRepository();

// Initialize services
const idempotencyService = new IdempotencyService(transactionRepo);
const eventService = new EventService(eventRepo, webhookRepo, webhookQueue);
const balanceService = new BalanceService(balanceRepo, transactionRepo, eventService);
const transactionService = new TransactionService(
  balanceRepo,
  transactionRepo,
  eventService,
  idempotencyService
);
const webhookService = new WebhookService(webhookRepo);
const creditLimitService = new CreditLimitService(balanceRepo, creditLimitRepo);

// Initialize controllers
const userController = new UserController(balanceService, transactionService);
const adminBalanceController = new AdminBalanceController(balanceService, transactionService);
const adminTransactionController = new AdminTransactionController(transactionService);
const adminWebhookController = new AdminWebhookController(webhookService);
const creditLimitController = new CreditLimitController(creditLimitService, balanceService);

export function createRoutes(): Router {
  const router = Router();

  // Health check routes (no auth required)
  router.use(healthRoutes);

  // Test routes (only in development/test environments)
  router.use('/test', testRoutes);

  // User routes
  router.use('/me', createUserRoutes(userController));

  // Admin routes
  router.use(
    '/admin',
    createAdminRoutes(adminBalanceController, adminTransactionController, adminWebhookController)
  );

  // Credit limit routes
  router.use('/credit-limits', createCreditLimitRoutes(creditLimitController));

  return router;
}
