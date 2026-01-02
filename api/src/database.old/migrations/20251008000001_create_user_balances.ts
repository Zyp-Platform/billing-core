import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('user_balances', (table) => {
    table.string('user_id', 255).primary();
    table.decimal('balance', 20, 2).notNullable().defaultTo(0.0);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    table.integer('version').notNullable().defaultTo(1);

    table.check('balance >= 0', undefined, 'balance_non_negative');
  });

  await knex.schema.raw(`
    CREATE INDEX idx_user_balances_updated ON user_balances(updated_at)
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('user_balances');
}
