import type { Knex } from 'knex';
import { v4 as uuidv4 } from 'uuid';

export async function seed(knex: Knex): Promise<void> {
  // Clear existing entries
  await knex('webhook_deliveries').del();

  // Helper to create past dates
  const daysAgo = (days: number, hours: number = 0) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    date.setHours(date.getHours() - hours);
    return date;
  };

  // Get sample event IDs from events table
  const events = await knex('events').select('id', 'event_type').limit(10);

  if (events.length === 0) {
    console.log('⚠️  No events found, skipping webhook deliveries seed');
    return;
  }

  // Insert test webhook deliveries
  const deliveries = [];

  // Successful deliveries
  deliveries.push({
    id: uuidv4(),
    webhook_config_id: 'webhook_001',
    event_id: events[0].id,
    event_type: events[0].event_type,
    payload: JSON.stringify({
      event_id: events[0].id,
      event_type: events[0].event_type,
      timestamp: daysAgo(5).toISOString(),
      data: {
        user_id: 'user_001',
        amount: '500.00',
      },
    }),
    status: 'SUCCESS',
    attempts: 1,
    last_attempt_at: daysAgo(5),
    response_status_code: 200,
    response_body: '{"status":"ok","received":true}',
    created_at: daysAgo(5),
  });

  if (events[1]) {
    deliveries.push({
      id: uuidv4(),
      webhook_config_id: 'webhook_002',
      event_id: events[1].id,
      event_type: events[1].event_type,
      payload: JSON.stringify({
        event_id: events[1].id,
        event_type: events[1].event_type,
        timestamp: daysAgo(4).toISOString(),
        data: {
          user_id: 'user_002',
          amount: '1000.00',
        },
      }),
      status: 'SUCCESS',
      attempts: 1,
      last_attempt_at: daysAgo(4),
      response_status_code: 200,
      response_body: '{"success":true}',
      created_at: daysAgo(4),
    });
  }

  // Failed deliveries (max retries exceeded)
  if (events[2]) {
    deliveries.push({
      id: uuidv4(),
      webhook_config_id: 'webhook_001',
      event_id: events[2].id,
      event_type: events[2].event_type,
      payload: JSON.stringify({
        event_id: events[2].id,
        event_type: events[2].event_type,
        timestamp: daysAgo(3).toISOString(),
        data: {
          user_id: 'user_003',
          amount: '250.00',
        },
      }),
      status: 'FAILED',
      attempts: 3,
      last_attempt_at: daysAgo(3),
      response_status_code: 500,
      response_body: '{"error":"Internal Server Error"}',
      created_at: daysAgo(3, 2),
    });
  }

  // Retrying delivery
  if (events[3]) {
    deliveries.push({
      id: uuidv4(),
      webhook_config_id: 'webhook_002',
      event_id: events[3].id,
      event_type: events[3].event_type,
      payload: JSON.stringify({
        event_id: events[3].id,
        event_type: events[3].event_type,
        timestamp: daysAgo(2).toISOString(),
        data: {
          user_id: 'user_004',
          amount: '750.00',
        },
      }),
      status: 'RETRYING',
      attempts: 2,
      last_attempt_at: daysAgo(2, 1),
      response_status_code: 503,
      response_body: '{"error":"Service Unavailable"}',
      created_at: daysAgo(2, 2),
    });
  }

  // Pending delivery
  if (events[4]) {
    deliveries.push({
      id: uuidv4(),
      webhook_config_id: 'webhook_003',
      event_id: events[4].id,
      event_type: events[4].event_type,
      payload: JSON.stringify({
        event_id: events[4].id,
        event_type: events[4].event_type,
        timestamp: daysAgo(1).toISOString(),
        data: {
          user_id: 'user_005',
          amount: '100.00',
        },
      }),
      status: 'PENDING',
      attempts: 0,
      last_attempt_at: null,
      response_status_code: null,
      response_body: null,
      created_at: daysAgo(1),
    });
  }

  // More successful deliveries
  if (events[5]) {
    deliveries.push({
      id: uuidv4(),
      webhook_config_id: 'webhook_004',
      event_id: events[5].id,
      event_type: events[5].event_type,
      payload: JSON.stringify({
        event_id: events[5].id,
        event_type: events[5].event_type,
        timestamp: daysAgo(1, 12).toISOString(),
        data: {
          user_id: 'user_006',
          amount: '300.00',
        },
      }),
      status: 'SUCCESS',
      attempts: 1,
      last_attempt_at: daysAgo(1, 12),
      response_status_code: 201,
      response_body: '{"message":"Event received and processed"}',
      created_at: daysAgo(1, 12),
    });
  }

  // Failed after timeout
  if (events[6]) {
    deliveries.push({
      id: uuidv4(),
      webhook_config_id: 'webhook_001',
      event_id: events[6].id,
      event_type: events[6].event_type,
      payload: JSON.stringify({
        event_id: events[6].id,
        event_type: events[6].event_type,
        timestamp: daysAgo(0, 18).toISOString(),
        data: {
          user_id: 'user_007',
          amount: '500.00',
        },
      }),
      status: 'FAILED',
      attempts: 3,
      last_attempt_at: daysAgo(0, 17),
      response_status_code: null,
      response_body: 'Error: Request timeout after 30000ms',
      created_at: daysAgo(0, 18),
    });
  }

  // Success after retry
  if (events[7]) {
    deliveries.push({
      id: uuidv4(),
      webhook_config_id: 'webhook_002',
      event_id: events[7].id,
      event_type: events[7].event_type,
      payload: JSON.stringify({
        event_id: events[7].id,
        event_type: events[7].event_type,
        timestamp: daysAgo(0, 12).toISOString(),
        data: {
          user_id: 'user_008',
          amount: '450.00',
        },
      }),
      status: 'SUCCESS',
      attempts: 2,
      last_attempt_at: daysAgo(0, 11),
      response_status_code: 200,
      response_body: '{"status":"ok","processed":true}',
      created_at: daysAgo(0, 12),
    });
  }

  // Recent pending
  if (events[8]) {
    deliveries.push({
      id: uuidv4(),
      webhook_config_id: 'webhook_004',
      event_id: events[8].id,
      event_type: events[8].event_type,
      payload: JSON.stringify({
        event_id: events[8].id,
        event_type: events[8].event_type,
        timestamp: daysAgo(0, 6).toISOString(),
        data: {
          user_id: 'user_009',
          amount: '1200.00',
        },
      }),
      status: 'PENDING',
      attempts: 0,
      last_attempt_at: null,
      response_status_code: null,
      response_body: null,
      created_at: daysAgo(0, 6),
    });
  }

  // Very recent success
  if (events[9]) {
    deliveries.push({
      id: uuidv4(),
      webhook_config_id: 'webhook_001',
      event_id: events[9].id,
      event_type: events[9].event_type,
      payload: JSON.stringify({
        event_id: events[9].id,
        event_type: events[9].event_type,
        timestamp: daysAgo(0, 2).toISOString(),
        data: {
          user_id: 'user_010',
          amount: '75.00',
        },
      }),
      status: 'SUCCESS',
      attempts: 1,
      last_attempt_at: daysAgo(0, 2),
      response_status_code: 200,
      response_body: '{"received":true}',
      created_at: daysAgo(0, 2),
    });
  }

  await knex('webhook_deliveries').insert(deliveries);

  console.log(`✅ Seeded ${deliveries.length} webhook deliveries`);
}
