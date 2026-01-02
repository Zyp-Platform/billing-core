import {
  AppError as BaseAppError,
  BadRequestError as BaseBadRequestError,
  UnauthorizedError as BaseUnauthorizedError,
  ForbiddenError as BaseForbiddenError,
  NotFoundError as BaseNotFoundError,
  InternalError as BaseInternalError,
  ValidationError as BaseValidationError,
} from '@zyp/fastify-plugins';

// Re-export base errors for compatibility
export { AppError } from '@zyp/fastify-plugins';
export const BadRequestError = BaseBadRequestError;
export const UnauthorizedError = BaseUnauthorizedError;
export const ForbiddenError = BaseForbiddenError;
export const NotFoundError = BaseNotFoundError;
export const InternalError = BaseInternalError;
export const ValidationError = BaseValidationError;

// User-credit specific errors extending shared base

export class BalanceAlreadyExistsError extends BaseAppError {
  constructor(message: string = 'Balance already initialized for this user') {
    super('BALANCE_ALREADY_EXISTS', message, 409);
  }
}

export class InsufficientBalanceError extends BaseAppError {
  constructor(message: string, currentBalance?: string, requestedAmount?: string) {
    super('INSUFFICIENT_BALANCE', message, 400, {
      current_balance: currentBalance,
      requested_amount: requestedAmount,
    });
  }
}

export class DuplicateTransactionError extends BaseAppError {
  constructor(message: string, existingTransactionId?: string) {
    super('DUPLICATE_TRANSACTION', message, 409, {
      existing_transaction_id: existingTransactionId,
    });
  }
}

export class ConcurrencyError extends BaseAppError {
  constructor(message: string = 'Concurrent modification detected') {
    super('CONCURRENCY_ERROR', message, 409);
  }
}

export class InvalidAmountError extends BaseAppError {
  constructor(message: string = 'Invalid amount') {
    super('INVALID_AMOUNT', message, 400);
  }
}
