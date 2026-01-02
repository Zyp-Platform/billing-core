import type { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing entries
  await knex('webhook_configs').del();

  // Insert test webhook configurations
  await knex('webhook_configs').insert([
    {
      id: 'webhook_001',
      url: 'https://api.example.com/webhooks/credits',
      secret_key: 'whsec_test_1234567890abcdef',
      events: JSON.stringify(['BALANCE_CREDITED', 'BALANCE_DEBITED', 'BALANCE_INITIALIZED']),
      is_active: true,
      retry_config: JSON.stringify({
        max_retries: 3,
        backoff_seconds: [60, 300, 900],
      }),
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: 'webhook_002',
      url: 'https://api.partner.com/events/balance',
      secret_key: 'whsec_partner_abcdef1234567890',
      events: JSON.stringify(['BALANCE_CREDITED', 'BALANCE_DEBITED']),
      is_active: true,
      retry_config: JSON.stringify({
        max_retries: 5,
        backoff_seconds: [30, 120, 300, 600, 1800],
      }),
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: 'webhook_003',
      url: 'https://webhook.site/test-credits',
      secret_key: 'whsec_test_site_xyz789',
      events: JSON.stringify(['BALANCE_INITIALIZED']),
      is_active: true,
      retry_config: JSON.stringify({
        max_retries: 3,
        backoff_seconds: [60, 300, 900],
      }),
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: 'webhook_004',
      url: 'https://analytics.company.com/credit-events',
      secret_key: 'whsec_analytics_secret_key',
      events: JSON.stringify(['BALANCE_CREDITED', 'BALANCE_DEBITED', 'BALANCE_INITIALIZED']),
      is_active: true,
      retry_config: JSON.stringify({
        max_retries: 2,
        backoff_seconds: [120, 600],
      }),
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
    {
      id: 'webhook_005',
      url: 'https://old-system.example.com/webhooks/credits',
      secret_key: 'whsec_old_system_deprecated',
      events: JSON.stringify(['BALANCE_CREDITED', 'BALANCE_DEBITED']),
      is_active: false, // Inactive webhook
      retry_config: JSON.stringify({
        max_retries: 3,
        backoff_seconds: [60, 300, 900],
      }),
      created_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    },
  ]);

  console.log('✅ Seeded 5 webhook configurations');
}
