import type { Request, Response, NextFunction } from 'express';
import type { CreditLimitService } from '../services/credit-limit.service.js';
import type { BalanceService } from '../services/balance.service.js';
import type {
  CreditLimitResponse,
  CreditLimitHistoryResponse,
  CreditListResponse,
} from '../types/credit-limit.js';
import { buildPaginationMeta, normalizePagination } from '../utils/pagination.js';

export class CreditLimitController {
  constructor(
    private creditLimitService: CreditLimitService,
    private balanceService: BalanceService
  ) {}

  async setCreditLimit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const body = req.body;

      const result = await this.creditLimitService.setCreditLimit({
        userId,
        creditLimit: body.credit_limit,
        reason: body.reason,
        performedByAdminId: body.performed_by_admin_id,
      });

      const info = await this.creditLimitService.getCreditLimitInfo(userId);

      const response: CreditLimitResponse = {
        user_id: userId,
        previous_limit: result.previous,
        new_limit: result.new,
        current_balance: info.current_balance,
        available_credit: info.available_credit,
        total_available_funds: info.total_available_funds,
        effective_minimum_balance: info.effective_minimum_balance,
        reason: body.reason,
        performed_by_admin_id: body.performed_by_admin_id,
        updated_at: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getCreditLimit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const info = await this.creditLimitService.getCreditLimitInfo(userId);
      res.status(200).json(info);
    } catch (error) {
      next(error);
    }
  }

  async removeCreditLimit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const body = req.body;

      const result = await this.creditLimitService.removeCreditLimit(
        userId,
        body.performed_by_admin_id,
        body.reason,
        body.force || false
      );

      const info = await this.creditLimitService.getCreditLimitInfo(userId);

      const response: CreditLimitResponse = {
        user_id: userId,
        previous_limit: result.previous,
        new_limit: result.new,
        current_balance: info.current_balance,
        available_credit: info.available_credit,
        total_available_funds: info.total_available_funds,
        effective_minimum_balance: info.effective_minimum_balance,
        reason: body.reason,
        performed_by_admin_id: body.performed_by_admin_id,
        updated_at: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getCreditLimitHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const query = req.query as any;
      const pagination = normalizePagination(query.page, query.limit);

      const { history, total } =
        await this.creditLimitService.creditLimitRepo.getCreditLimitHistory(
          userId,
          pagination.page,
          pagination.limit
        );

      const response: CreditLimitHistoryResponse = {
        user_id: userId,
        history: history.map((h) => ({
          id: h.id,
          previous_limit: parseFloat(h.previous_limit as any),
          new_limit: parseFloat(h.new_limit as any),
          performed_by_admin_id: h.performed_by_admin_id,
          reason: h.reason,
          created_at: h.created_at.toISOString(),
        })),
        pagination: buildPaginationMeta(pagination.page, pagination.limit, total),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async listUsersWithCredit(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const query = req.query as any;
      const pagination = normalizePagination(query.page, query.limit);
      const minUtilization = query.min_utilization ? parseFloat(query.min_utilization) : undefined;

      const { users, total } = await this.creditLimitService.creditLimitRepo.listUsersWithCredit(
        pagination.page,
        pagination.limit,
        minUtilization
      );

      const userSummaries = await Promise.all(
        users.map(async (user) => {
          const info = await this.creditLimitService.getCreditLimitInfo(user.user_id);
          return {
            user_id: user.user_id,
            credit_limit: info.credit_limit,
            current_balance: info.current_balance,
            available_credit: info.available_credit,
            credit_used: info.credit_used,
            credit_utilization_percent: info.credit_utilization_percent,
            is_over_limit: info.is_over_limit,
            overlimit_amount: info.overlimit_amount,
            limit_set_at: user.updated_at.toISOString(),
          };
        })
      );

      const summary = {
        total_users_with_credit: total,
        total_credit_extended: userSummaries.reduce((sum, u) => sum + u.credit_limit, 0),
        total_credit_used: userSummaries.reduce((sum, u) => sum + u.credit_used, 0),
        average_utilization:
          userSummaries.length > 0
            ? userSummaries.reduce((sum, u) => sum + u.credit_utilization_percent, 0) /
              userSummaries.length
            : 0,
        users_over_limit: userSummaries.filter((u) => u.is_over_limit).length,
      };

      const response: CreditListResponse = {
        users: userSummaries,
        summary,
        pagination: buildPaginationMeta(pagination.page, pagination.limit, total),
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}
