import { ErrorCode } from '../types/enums.js';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public errorCode: ErrorCode,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(404, ErrorCode.USER_NOT_FOUND, message);
  }
}

export class BalanceAlreadyExistsError extends AppError {
  constructor(message: string = 'Balance already initialized for this user') {
    super(409, ErrorCode.BALANCE_ALREADY_EXISTS, message);
  }
}

export class InsufficientBalanceError extends AppError {
  constructor(message: string, currentBalance?: string, requestedAmount?: string) {
    super(400, ErrorCode.INSUFFICIENT_BALANCE, message, {
      current_balance: currentBalance,
      requested_amount: requestedAmount,
    });
  }
}

export class DuplicateTransactionError extends AppError {
  constructor(message: string, existingTransactionId?: string) {
    super(409, ErrorCode.DUPLICATE_TRANSACTION, message, {
      existing_transaction_id: existingTransactionId,
    });
  }
}

export class ConcurrencyError extends AppError {
  constructor(message: string = 'Concurrent modification detected') {
    super(409, ErrorCode.CONCURRENCY_ERROR, message);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, errors?: any) {
    super(400, ErrorCode.VALIDATION_ERROR, message, errors);
  }
}

export class InvalidAmountError extends AppError {
  constructor(message: string = 'Invalid amount') {
    super(400, ErrorCode.INVALID_AMOUNT, message);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(401, ErrorCode.UNAUTHORIZED, message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Insufficient permissions') {
    super(403, ErrorCode.FORBIDDEN, message);
  }
}

export class InternalError extends AppError {
  constructor(message: string = 'An unexpected error occurred') {
    super(500, ErrorCode.INTERNAL_ERROR, message);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string = 'Bad request', details?: any) {
    super(400, ErrorCode.VALIDATION_ERROR, message, details);
  }
}
