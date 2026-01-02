import type { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing entries
  await knex('user_balances').del();

  // Insert test user balances
  await knex('user_balances').insert([
    {
      user_id: 'user_001',
      balance: '1500.00',
      version: 1,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      user_id: 'user_002',
      balance: '2500.50',
      version: 1,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      user_id: 'user_003',
      balance: '500.25',
      version: 1,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      user_id: 'user_004',
      balance: '10000.00',
      version: 1,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      user_id: 'user_005',
      balance: '0.00',
      version: 1,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      user_id: 'user_006',
      balance: '750.75',
      version: 2,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      user_id: 'user_007',
      balance: '3250.00',
      version: 1,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      user_id: 'user_008',
      balance: '125.50',
      version: 1,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      user_id: 'user_009',
      balance: '5000.00',
      version: 3,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      user_id: 'user_010',
      balance: '99.99',
      version: 1,
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);

  console.log('✅ Seeded 10 user balances');
}
