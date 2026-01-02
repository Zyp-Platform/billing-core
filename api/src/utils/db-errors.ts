import {
  BalanceAlreadyExistsError,
  DuplicateTransactionError,
  InvalidAmountError,
  InsufficientBalanceError,
  NotFoundError,
  InternalError,
} from './errors.js';
import logger from './logger.js';

/**
 * PostgreSQL error codes
 * https://www.postgresql.org/docs/current/errcodes-appendix.html
 */
export enum PostgresErrorCode {
  UNIQUE_VIOLATION = '23505',
  CHECK_VIOLATION = '23514',
  FOREIGN_KEY_VIOLATION = '23503',
  NOT_NULL_VIOLATION = '23502',
  CONNECTION_EXCEPTION = '08000',
  CONNECTION_FAILURE = '08006',
}

/**
 * Database constraint names (from migrations)
 */
export enum ConstraintName {
  // user_balances table
  USER_BALANCES_PK = 'user_balances_pkey',
  BALANCE_NON_NEGATIVE = 'user_balances_balance_check',

  // transactions table
  TRANSACTIONS_PK = 'transactions_pkey',
  IDEMPOTENCY_UNIQUE = 'transactions_idempotency_key_unique',
  AMOUNT_POSITIVE = 'transactions_amount_check',
  BALANCE_AFTER_NON_NEGATIVE = 'transactions_balance_after_check',

  // webhook_configs table
  WEBHOOK_CONFIGS_PK = 'webhook_configs_pkey',

  // webhook_deliveries table
  WEBHOOK_DELIVERIES_PK = 'webhook_deliveries_pkey',
  WEBHOOK_DELIVERIES_FK = 'webhook_deliveries_webhook_config_id_foreign',
}

interface DatabaseError {
  code?: string;
  constraint?: string;
  detail?: string;
  table?: string;
  column?: string;
  message?: string;
  stack?: string;
}

/**
 * Translate database errors to application errors
 * Call this in repository catch blocks
 */
export function handleDatabaseError(error: DatabaseError): never {
  // Log original error for debugging
  logger.debug('Database error caught', {
    code: error.code,
    constraint: error.constraint,
    detail: error.detail,
    table: error.table,
  });

  // Handle specific error codes
  if (error.code === PostgresErrorCode.UNIQUE_VIOLATION) {
    return handleUniqueViolation(error);
  }

  if (error.code === PostgresErrorCode.CHECK_VIOLATION) {
    return handleCheckViolation(error);
  }

  if (error.code === PostgresErrorCode.FOREIGN_KEY_VIOLATION) {
    return handleForeignKeyViolation(error);
  }

  if (error.code === PostgresErrorCode.NOT_NULL_VIOLATION) {
    return handleNotNullViolation(error);
  }

  if (
    error.code === PostgresErrorCode.CONNECTION_EXCEPTION ||
    error.code === PostgresErrorCode.CONNECTION_FAILURE ||
    error.code === 'ECONNREFUSED' ||
    error.code === 'ETIMEDOUT'
  ) {
    logger.error('Database connection error', {
      code: error.code,
      message: error.message,
    });
    throw new InternalError('Database connection failed');
  }

  // Unknown database error - log and throw generic error
  logger.error('Unknown database error', {
    code: error.code,
    message: error.message,
    constraint: error.constraint,
    stack: error.stack,
  });

  throw new InternalError('Database operation failed');
}

/**
 * Handle unique constraint violations (23505)
 */
function handleUniqueViolation(error: DatabaseError): never {
  const constraint = error.constraint;

  switch (constraint) {
    case ConstraintName.USER_BALANCES_PK:
      throw new BalanceAlreadyExistsError('Balance already initialized for this user');

    case ConstraintName.IDEMPOTENCY_UNIQUE: {
      // Extract idempotency key from error detail if available
      const match = error.detail?.match(/Key \(idempotency_key\)=\(([^)]+)\)/);
      const idempotencyKey = match ? match[1] : 'unknown';

      throw new DuplicateTransactionError(
        `Transaction with idempotency key already exists: ${idempotencyKey}`
      );
    }

    case ConstraintName.TRANSACTIONS_PK:
      throw new InternalError('Duplicate transaction ID');

    case ConstraintName.WEBHOOK_CONFIGS_PK:
      throw new InternalError('Duplicate webhook configuration ID');

    case ConstraintName.WEBHOOK_DELIVERIES_PK:
      throw new InternalError('Duplicate webhook delivery ID');

    default:
      logger.warn('Unknown unique constraint violation', {
        constraint,
        detail: error.detail,
      });
      throw new InternalError('Unique constraint violation');
  }
}

/**
 * Handle check constraint violations (23514)
 */
function handleCheckViolation(error: DatabaseError): never {
  const constraint = error.constraint;

  switch (constraint) {
    case ConstraintName.BALANCE_NON_NEGATIVE:
      throw new InsufficientBalanceError('Operation would result in negative balance');

    case ConstraintName.AMOUNT_POSITIVE:
      throw new InvalidAmountError('Transaction amount must be positive');

    case ConstraintName.BALANCE_AFTER_NON_NEGATIVE:
      throw new InsufficientBalanceError('Insufficient balance for this transaction');

    default:
      logger.warn('Unknown check constraint violation', {
        constraint,
        detail: error.detail,
      });
      throw new InvalidAmountError('Amount validation failed');
  }
}

/**
 * Handle foreign key violations (23503)
 */
function handleForeignKeyViolation(error: DatabaseError): never {
  const constraint = error.constraint;

  switch (constraint) {
    case ConstraintName.WEBHOOK_DELIVERIES_FK:
      throw new NotFoundError('Webhook configuration not found');

    default:
      logger.warn('Unknown foreign key violation', {
        constraint,
        detail: error.detail,
      });
      throw new NotFoundError('Referenced record does not exist');
  }
}

/**
 * Handle not-null violations (23502)
 */
function handleNotNullViolation(error: DatabaseError): never {
  const column = error.column;
  const table = error.table;

  logger.warn('Not-null constraint violation', {
    table,
    column,
  });

  throw new InternalError(`Required field missing: ${column}`);
}

/**
 * Wrap repository operations with error handling
 * Usage: await withDbErrorHandling(() => db('table').insert(...))
 */
export async function withDbErrorHandling<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    return handleDatabaseError(error as DatabaseError);
  }
}
