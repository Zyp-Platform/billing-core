import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Add credit_limit column to user_balances table
  await knex.schema.alterTable('user_balances', (table) => {
    table.decimal('credit_limit', 20, 2).notNullable().defaultTo(0.0);
  });

  // Add check constraint
  await knex.raw(`
    ALTER TABLE user_balances
    ADD CONSTRAINT credit_limit_non_negative CHECK (credit_limit >= 0)
  `);

  // Create index for users with credit limits
  await knex.raw(`
    CREATE INDEX idx_user_balances_credit ON user_balances(credit_limit)
    WHERE credit_limit > 0
  `);

  // Create credit_limit_history table
  await knex.schema.createTable('credit_limit_history', (table) => {
    table.string('id', 36).primary();
    table.string('user_id', 255).notNullable();
    table.decimal('previous_limit', 20, 2).notNullable();
    table.decimal('new_limit', 20, 2).notNullable();
    table.string('performed_by_admin_id', 255).notNullable();
    table.text('reason').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    // Foreign key constraint
    table.foreign('user_id').references('user_id').inTable('user_balances').onDelete('CASCADE');
  });

  // Create indexes for credit_limit_history
  await knex.raw(`
    CREATE INDEX idx_credit_history_user ON credit_limit_history(user_id, created_at DESC)
  `);
  await knex.raw(`
    CREATE INDEX idx_credit_history_admin ON credit_limit_history(performed_by_admin_id, created_at DESC)
  `);
  await knex.raw(`
    CREATE INDEX idx_credit_history_created ON credit_limit_history(created_at DESC)
  `);
}

export async function down(knex: Knex): Promise<void> {
  // Drop indexes
  await knex.raw('DROP INDEX IF EXISTS idx_credit_history_created');
  await knex.raw('DROP INDEX IF EXISTS idx_credit_history_admin');
  await knex.raw('DROP INDEX IF EXISTS idx_credit_history_user');

  // Drop credit_limit_history table
  await knex.schema.dropTableIfExists('credit_limit_history');

  // Drop credit_limit column and index from user_balances
  await knex.raw('DROP INDEX IF EXISTS idx_user_balances_credit');
  await knex.raw('ALTER TABLE user_balances DROP CONSTRAINT IF EXISTS credit_limit_non_negative');
  await knex.schema.alterTable('user_balances', (table) => {
    table.dropColumn('credit_limit');
  });
}
