import type { Knex } from 'knex';
import { v4 as uuidv4 } from 'uuid';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing entries
  await knex('events').del();

  // Helper to create past dates
  const daysAgo = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
  };

  // Insert test events
  await knex('events').insert([
    // Balance initialization events
    {
      id: uuidv4(),
      event_type: 'BALANCE_INITIALIZED',
      aggregate_id: 'user_001',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        user_id: 'user_001',
        initial_balance: '1000.00',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(30),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_INITIALIZED',
      aggregate_id: 'user_002',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        user_id: 'user_002',
        initial_balance: '2000.00',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(25),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_INITIALIZED',
      aggregate_id: 'user_003',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        user_id: 'user_003',
        initial_balance: '1000.00',
        performed_by_admin_id: 'admin_002',
      }),
      created_at: daysAgo(20),
    },

    // Balance credited events (bonuses, refunds)
    {
      id: uuidv4(),
      event_type: 'BALANCE_CREDITED',
      aggregate_id: 'user_001',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_001',
        amount: '500.00',
        balance_before: '1000.00',
        balance_after: '1500.00',
        transaction_type: 'BONUS',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(29),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_CREDITED',
      aggregate_id: 'user_002',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_002',
        amount: '500.50',
        balance_before: '2000.00',
        balance_after: '2500.50',
        transaction_type: 'BONUS',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(20),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_CREDITED',
      aggregate_id: 'user_004',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_004',
        amount: '2500.00',
        balance_before: '2500.00',
        balance_after: '5000.00',
        transaction_type: 'REFUND',
        performed_by_admin_id: 'admin_002',
      }),
      created_at: daysAgo(40),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_CREDITED',
      aggregate_id: 'user_004',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_004',
        amount: '5000.00',
        balance_before: '5000.00',
        balance_after: '10000.00',
        transaction_type: 'BONUS',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(10),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_CREDITED',
      aggregate_id: 'user_007',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_007',
        amount: '250.00',
        balance_before: '3000.00',
        balance_after: '3250.00',
        transaction_type: 'BONUS',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(7),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_CREDITED',
      aggregate_id: 'user_009',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_009',
        amount: '1000.00',
        balance_before: '2000.00',
        balance_after: '3000.00',
        transaction_type: 'BONUS',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(40),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_CREDITED',
      aggregate_id: 'user_009',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_009',
        amount: '2000.00',
        balance_before: '3000.00',
        balance_after: '5000.00',
        transaction_type: 'BONUS',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(30),
    },

    // Balance debited events (purchases, penalties)
    {
      id: uuidv4(),
      event_type: 'BALANCE_DEBITED',
      aggregate_id: 'user_003',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_003',
        amount: '499.75',
        balance_before: '1000.00',
        balance_after: '500.25',
        transaction_type: 'PURCHASE',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(15),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_DEBITED',
      aggregate_id: 'user_004',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_004',
        amount: '2500.00',
        balance_before: '5000.00',
        balance_after: '2500.00',
        transaction_type: 'PURCHASE',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(45),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_DEBITED',
      aggregate_id: 'user_006',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_006',
        amount: '249.25',
        balance_before: '1000.00',
        balance_after: '750.75',
        transaction_type: 'PENALTY',
        performed_by_admin_id: 'admin_002',
      }),
      created_at: daysAgo(10),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_DEBITED',
      aggregate_id: 'user_008',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_008',
        amount: '124.50',
        balance_before: '500.00',
        balance_after: '375.50',
        transaction_type: 'PURCHASE',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(6),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_DEBITED',
      aggregate_id: 'user_008',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_008',
        amount: '250.00',
        balance_before: '375.50',
        balance_after: '125.50',
        transaction_type: 'PURCHASE',
        performed_by_admin_id: 'admin_001',
      }),
      created_at: daysAgo(3),
    },
    {
      id: uuidv4(),
      event_type: 'BALANCE_DEBITED',
      aggregate_id: 'user_010',
      aggregate_type: 'USER_BALANCE',
      payload: JSON.stringify({
        transaction_id: uuidv4(),
        user_id: 'user_010',
        amount: '0.01',
        balance_before: '100.00',
        balance_after: '99.99',
        transaction_type: 'ADMIN_CORRECTION',
        performed_by_admin_id: 'admin_002',
      }),
      created_at: daysAgo(1),
    },
  ]);

  console.log('✅ Seeded 16 events');
}
