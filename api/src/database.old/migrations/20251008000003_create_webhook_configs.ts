import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('webhook_configs', (table) => {
    table.string('id', 36).primary();
    table.string('url', 2048).notNullable();
    table.string('secret_key', 255).notNullable();
    table.json('events').notNullable();
    table.boolean('is_active').notNullable().defaultTo(true);
    table.json('retry_config').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('webhook_configs');
}
