import { Router } from 'express';
import type { CreditLimitController } from '../controllers/credit-limit.controller.js';
import { authenticateJWT } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/rbac.middleware.js';
import { validateBody } from '../middleware/validation.middleware.js';
import {
  setCreditLimitSchema,
  removeCreditLimitSchema,
} from '../validators/credit-limit.validator.js';
import { adminLimiter } from '../middleware/rate-limit.middleware.js';

export function createCreditLimitRoutes(creditLimitController: CreditLimitController): Router {
  const router = Router();

  // Apply authentication, authorization, and rate limiting
  router.use(authenticateJWT, requireAdmin, adminLimiter);

  // POST /credit-limits/users/:userId - Set/update credit limit
  router.post(
    '/users/:userId',
    validateBody(setCreditLimitSchema),
    creditLimitController.setCreditLimit.bind(creditLimitController)
  );

  // GET /credit-limits/users/:userId - Get credit limit info
  router.get('/users/:userId', creditLimitController.getCreditLimit.bind(creditLimitController));

  // DELETE /credit-limits/users/:userId - Remove credit limit
  router.delete(
    '/users/:userId',
    validateBody(removeCreditLimitSchema),
    creditLimitController.removeCreditLimit.bind(creditLimitController)
  );

  // GET /credit-limits/users/:userId/history - Get credit limit history
  router.get(
    '/users/:userId/history',
    creditLimitController.getCreditLimitHistory.bind(creditLimitController)
  );

  // GET /credit-limits/users - List users with credit
  router.get('/users', creditLimitController.listUsersWithCredit.bind(creditLimitController));

  return router;
}
