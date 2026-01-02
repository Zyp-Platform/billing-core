import type { BalanceRepository } from '../repositories/balance.repository.js';
import type { CreditLimitRepository } from '../repositories/credit-limit.repository.js';
import type { SetCreditLimitRequest, CreditLimitInfo } from '../types/credit-limit.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';
import db from '../config/database.js';

export class CreditLimitService {
  constructor(
    private balanceRepo: BalanceRepository,
    public creditLimitRepo: CreditLimitRepository
  ) {}

  async setCreditLimit(request: SetCreditLimitRequest): Promise<{ previous: number; new: number }> {
    return db.transaction(async (trx) => {
      const balance = await this.balanceRepo.findByUserId(request.userId);

      if (!balance) {
        throw new NotFoundError('User balance not found');
      }

      const currentBalance = parseFloat(balance.balance);

      // Validation: Cannot set credit limit below current negative balance
      if (currentBalance < 0 && request.creditLimit < Math.abs(currentBalance)) {
        throw new BadRequestError(
          `Cannot set credit limit below current negative balance. Current balance: ${currentBalance}, Minimum required limit: ${Math.abs(currentBalance)}`
        );
      }

      return this.creditLimitRepo.setCreditLimit(
        request.userId,
        request.creditLimit,
        request.performedByAdminId,
        request.reason,
        trx
      );
    });
  }

  async removeCreditLimit(
    userId: string,
    performedByAdminId: string,
    reason: string,
    force: boolean = false
  ): Promise<{ previous: number; new: number }> {
    const balance = await this.balanceRepo.findByUserId(userId);

    if (!balance) {
      throw new NotFoundError('User balance not found');
    }

    const currentBalance = parseFloat(balance.balance);

    // Validation: Cannot remove credit if user has negative balance (unless forced)
    if (currentBalance < 0 && !force) {
      throw new BadRequestError(
        `Cannot remove credit limit while user has negative balance: ${currentBalance}. User must pay off balance first or use force=true.`
      );
    }

    return this.setCreditLimit({
      userId,
      creditLimit: 0,
      performedByAdminId,
      reason,
    });
  }

  async getCreditLimitInfo(userId: string): Promise<CreditLimitInfo> {
    const balance = await this.balanceRepo.findByUserId(userId);

    if (!balance) {
      throw new NotFoundError('User balance not found');
    }

    const currentBalance = parseFloat(balance.balance);
    const creditLimit = parseFloat(balance.credit_limit);
    const creditUsed = currentBalance < 0 ? Math.abs(currentBalance) : 0;
    const availableCredit = creditLimit - creditUsed;
    const totalAvailableFunds = currentBalance + creditLimit;
    const effectiveMinimumBalance = -creditLimit;
    const isOverLimit = currentBalance < effectiveMinimumBalance;
    const creditUtilization = creditLimit > 0 ? (creditUsed / creditLimit) * 100 : 0;

    return {
      user_id: userId,
      credit_limit: creditLimit,
      current_balance: currentBalance,
      available_credit: availableCredit,
      credit_used: creditUsed,
      credit_utilization_percent: creditUtilization,
      total_available_funds: totalAvailableFunds,
      effective_minimum_balance: effectiveMinimumBalance,
      is_over_limit: isOverLimit,
      overlimit_amount: isOverLimit ? Math.abs(currentBalance) - creditLimit : undefined,
    };
  }

  calculateAvailableFunds(balance: number, creditLimit: number): number {
    return balance + creditLimit;
  }

  canAffordPurchase(balance: number, creditLimit: number, amount: number): boolean {
    const effectiveMinimum = -creditLimit;
    return balance - amount >= effectiveMinimum;
  }
}
