import { v4 as uuidv4 } from 'uuid';
import db from '../config/database.js';
import type { BalanceRepository } from '../repositories/balance.repository.js';
import type { TransactionRepository } from '../repositories/transaction.repository.js';
import type { EventService } from './event.service.js';
import type { UserBalance } from '../types/models.js';
import { TransactionType } from '../types/enums.js';
import { toDecimal } from '../utils/decimal.js';
import { BalanceAlreadyExistsError, NotFoundError } from '../utils/errors.js';
import logger from '../utils/logger.js';

export interface InitializeBalanceParams {
  userId: string;
  initialBalance: number;
  idempotencyKey: string;
  performedByAdminId: string;
}

export class BalanceService {
  constructor(
    private balanceRepo: BalanceRepository,
    private transactionRepo: TransactionRepository,
    private eventService: EventService
  ) {}

  async initialize(params: InitializeBalanceParams): Promise<UserBalance> {
    // Execute database transaction with all checks inside
    const result = await db.transaction(async (trx) => {
      // Step 1: Check if idempotency key already used (within transaction)
      const existingTransaction = await trx('transactions')
        .where({ idempotency_key: params.idempotencyKey })
        .first();

      if (existingTransaction) {
        // Idempotent request - balance should already exist
        logger.info('Idempotent balance initialization request', {
          userId: params.userId,
          idempotencyKey: params.idempotencyKey,
          existingTransactionId: existingTransaction.id,
        });

        const existingBalance = await trx('user_balances')
          .where({ user_id: params.userId })
          .first();

        if (!existingBalance) {
          // Inconsistent state - transaction exists but balance doesn't
          logger.error('Inconsistent state: transaction exists but balance not found', {
            userId: params.userId,
            idempotencyKey: params.idempotencyKey,
            transactionId: existingTransaction.id,
          });
          throw new Error('Inconsistent state detected');
        }

        // Return existing balance, no event to queue
        return { balance: existingBalance, event: null };
      }

      // Step 2: Check if balance already exists (within transaction)
      const existingBalance = await trx('user_balances').where({ user_id: params.userId }).first();

      if (existingBalance) {
        // Balance exists but different idempotency key - not allowed
        logger.warn('Attempted to initialize already-initialized balance', {
          userId: params.userId,
          idempotencyKey: params.idempotencyKey,
          existingBalance: existingBalance.balance,
        });
        throw new BalanceAlreadyExistsError();
      }

      // Step 3: Create balance (database constraint prevents duplicates)
      const initialBalanceDecimal = toDecimal(params.initialBalance);

      const balance = await this.balanceRepo.create(params.userId, initialBalanceDecimal, trx);

      // Step 4: Create initialization transaction record
      await this.transactionRepo.create(
        {
          id: uuidv4(),
          idempotencyKey: params.idempotencyKey,
          userId: params.userId,
          transactionType: TransactionType.ADJUSTMENT,
          amount: initialBalanceDecimal.toFixed(2),
          balanceBefore: '0.00',
          balanceAfter: initialBalanceDecimal.toFixed(2),
          performedByAdminId: params.performedByAdminId,
          note: 'Initial balance',
        },
        trx
      );

      // Step 5: Emit event WITHIN transaction
      const event = await this.eventService.emitBalanceInitialized(
        {
          userId: params.userId,
          initialBalance: initialBalanceDecimal.toFixed(2),
          performedByAdminId: params.performedByAdminId,
        },
        trx
      );

      logger.info('Balance initialized', {
        userId: params.userId,
        initialBalance: params.initialBalance,
      });

      // Return both balance and event
      return { balance, event };
    });

    // Transaction committed successfully at this point
    // Queue webhooks AFTER commit (if event was created)
    if (result.event) {
      await this.eventService.queueWebhooksForEvent(result.event);
    }

    return result.balance;
  }

  async getBalance(userId: string): Promise<UserBalance> {
    const balance = await this.balanceRepo.findByUserId(userId);
    if (!balance) {
      throw new NotFoundError('User balance not found');
    }
    return balance;
  }

  async getAllBalances(): Promise<UserBalance[]> {
    const balances = await db('user_balances').select('*').orderBy('user_id', 'asc');
    return balances;
  }
}
