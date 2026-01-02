import type { TransactionRepository } from '../repositories/transaction.repository.js';
import type { Transaction } from '../types/models.js';

export class IdempotencyService {
  constructor(private transactionRepo: TransactionRepository) {}

  async checkKey(idempotencyKey: string): Promise<Transaction | null> {
    return await this.transactionRepo.findByIdempotencyKey(idempotencyKey);
  }
}
