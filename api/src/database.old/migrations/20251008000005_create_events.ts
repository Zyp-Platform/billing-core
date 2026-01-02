import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('events', (table) => {
    table.string('id', 36).primary();
    table.string('event_type', 50).notNullable();
    table.string('aggregate_id', 255).notNullable();
    table.string('aggregate_type', 50).notNullable();
    table.json('payload').notNullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.raw(`
    CREATE INDEX idx_events_type ON events(event_type, created_at DESC);
    CREATE INDEX idx_events_aggregate ON events(aggregate_id, created_at DESC);
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('events');
}
