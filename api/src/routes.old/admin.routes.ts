import { Router } from 'express';
import type { AdminBalanceController } from '../controllers/admin-balance.controller.js';
import type { AdminTransactionController } from '../controllers/admin-transaction.controller.js';
import type { AdminWebhookController } from '../controllers/admin-webhook.controller.js';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/rbac.middleware.js';
import { validateBody, validateQuery } from '../middleware/validation.middleware.js';
import { initializeBalanceSchema } from '../validators/balance.validator.js';
import {
  addCreditsSchema,
  removeCreditsSchema,
  transactionQuerySchema,
} from '../validators/transaction.validator.js';
import { createWebhookSchema } from '../validators/webhook.validator.js';
import { adminLimiter } from '../middleware/rate-limit.middleware.js';

export function createAdminRoutes(
  balanceController: AdminBalanceController,
  transactionController: AdminTransactionController,
  webhookController: AdminWebhookController
): Router {
  const router = Router();

  // Apply authentication, authorization, and rate limiting
  router.use(authenticateJWT, requireAdmin, adminLimiter);

  // Balance endpoints
  router.get('/users/balances', balanceController.getAllBalances.bind(balanceController));

  router.get('/users/:userId/balance', balanceController.getBalance.bind(balanceController));

  router.post(
    '/users/:userId/balance',
    validateBody(initializeBalanceSchema),
    balanceController.initializeBalance.bind(balanceController)
  );

  router.post(
    '/users/:userId/credits',
    validateBody(addCreditsSchema),
    balanceController.addCredits.bind(balanceController)
  );

  router.post(
    '/users/:userId/debits',
    validateBody(removeCreditsSchema),
    balanceController.removeCredits.bind(balanceController)
  );

  // Transaction endpoints
  router.get(
    '/users/:userId/transactions',
    validateQuery(transactionQuerySchema),
    transactionController.getUserTransactions.bind(transactionController)
  );

  router.get(
    '/transactions/:transactionId',
    transactionController.getTransactionById.bind(transactionController)
  );

  router.get(
    '/transactions',
    transactionController.getTransactionsByReference.bind(transactionController)
  );

  // Webhook endpoints
  router.post(
    '/webhooks',
    validateBody(createWebhookSchema),
    webhookController.createWebhook.bind(webhookController)
  );

  router.get('/webhooks', webhookController.listWebhooks.bind(webhookController));

  router.delete('/webhooks/:webhookId', webhookController.deleteWebhook.bind(webhookController));

  return router;
}
