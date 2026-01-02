import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // Drop constraints that prevent negative balances (needed for credit limits)
  await knex.raw('ALTER TABLE transactions DROP CONSTRAINT IF EXISTS balance_after_non_negative');
  await knex.raw('ALTER TABLE user_balances DROP CONSTRAINT IF EXISTS balance_non_negative');
}

export async function down(knex: Knex): Promise<void> {
  // Re-add the constraints if rolling back
  await knex.raw(
    'ALTER TABLE transactions ADD CONSTRAINT balance_after_non_negative CHECK (balance_after >= 0)'
  );
  await knex.raw(
    'ALTER TABLE user_balances ADD CONSTRAINT balance_non_negative CHECK (balance >= 0)'
  );
}
