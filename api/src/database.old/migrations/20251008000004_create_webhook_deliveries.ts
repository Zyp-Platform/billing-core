import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('webhook_deliveries', (table) => {
    table.string('id', 36).primary();
    table.string('webhook_config_id', 36).notNullable();
    table.string('event_id', 36).notNullable();
    table.string('event_type', 50).notNullable();
    table.json('payload').notNullable();
    table.string('status', 20).notNullable();
    table.integer('attempts').notNullable().defaultTo(0);
    table.timestamp('last_attempt_at').nullable();
    table.integer('response_status_code').nullable();
    table.text('response_body').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    table.foreign('webhook_config_id').references('id').inTable('webhook_configs');
  });

  await knex.schema.raw(`
    CREATE INDEX idx_webhook_deliveries_status ON webhook_deliveries(status, created_at);
    CREATE INDEX idx_webhook_deliveries_event ON webhook_deliveries(event_id);
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('webhook_deliveries');
}
