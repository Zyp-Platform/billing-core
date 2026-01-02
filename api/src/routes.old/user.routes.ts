import { Router } from 'express';
import type { UserController } from '../controllers/user.controller.js';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { requireUser } from '../middleware/rbac.middleware.js';
import { validateBody, validateQuery } from '../middleware/validation.middleware.js';
import {
  createPurchaseSchema,
  transactionQuerySchema,
} from '../validators/transaction.validator.js';
import { apiLimiter } from '../middleware/rate-limit.middleware.js';

export function createUserRoutes(userController: UserController): Router {
  const router = Router();

  // Apply authentication and rate limiting
  router.use(authenticateJWT, requireUser, apiLimiter);

  // GET /me/balance
  router.get('/balance', userController.getMyBalance.bind(userController));

  // GET /me/transactions
  router.get(
    '/transactions',
    validateQuery(transactionQuerySchema),
    userController.getMyTransactions.bind(userController)
  );

  // POST /me/purchase
  router.post(
    '/purchase',
    validateBody(createPurchaseSchema),
    userController.createPurchase.bind(userController)
  );

  return router;
}
