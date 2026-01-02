import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('transactions', (table) => {
    table.string('id', 36).primary();
    table.string('idempotency_key', 255).notNullable().unique();
    table.string('user_id', 255).notNullable();
    table.string('transaction_type', 50).notNullable();
    table.decimal('amount', 20, 2).notNullable();
    table.decimal('balance_before', 20, 2).notNullable();
    table.decimal('balance_after', 20, 2).notNullable();
    table.string('reference_id', 255).nullable();
    table.string('performed_by_admin_id', 255).nullable();
    table.text('note').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    table.check('amount > 0', undefined, 'amount_positive');
    table.check('balance_after >= 0', undefined, 'balance_after_non_negative');
  });

  await knex.schema.raw(`
    CREATE INDEX idx_transactions_user ON transactions(user_id, created_at DESC);
    CREATE INDEX idx_transactions_type ON transactions(transaction_type, created_at DESC);
    CREATE INDEX idx_transactions_admin ON transactions(performed_by_admin_id, created_at DESC);
    CREATE INDEX idx_transactions_reference ON transactions(reference_id);
    CREATE INDEX idx_transactions_created ON transactions(created_at DESC);
    CREATE UNIQUE INDEX idx_idempotency ON transactions(idempotency_key);
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('transactions');
}
