/**
 * User Credit Database Seed Script
 * Seeds test data for user balances, transactions, and webhooks
 * Uses faker for realistic, deterministic data generation
 */

import { PrismaClient } from './generated/client/index.js';
import { faker } from '@faker-js/faker';
import { randomUUID } from 'crypto';

const prisma = new PrismaClient();

// Seed faker for deterministic data
faker.seed(12347);

// ============================================================================
// Factory Functions - Create realistic test data
// ============================================================================

/**
 * Transaction types supported by the system
 */
const TRANSACTION_TYPES = ['CREDIT', 'DEBIT', 'ADJUSTMENT', 'REFUND', 'PURCHASE'] as const;

/**
 * Create a user balance record
 */
function makeUserBalance(userId: string) {
  return {
    userId,
    balance: faker.number.float({ min: 0, max: 10000, fractionDigits: 2 }),
    creditLimit: faker.number.float({ min: 100, max: 5000, fractionDigits: 2 }),
  };
}

/**
 * Create a transaction for a user
 */
function makeTransaction(userId: string, currentBalance: number) {
  const transactionType = faker.helpers.arrayElement(TRANSACTION_TYPES);
  const amount = faker.number.float({ min: 1, max: 500, fractionDigits: 2 });

  let balanceAfter: number;
  if (transactionType === 'CREDIT' || transactionType === 'REFUND') {
    balanceAfter = currentBalance + amount;
  } else {
    balanceAfter = Math.max(0, currentBalance - amount);
  }

  return {
    id: randomUUID(),
    idempotencyKey: randomUUID(),
    userId,
    transactionType,
    amount,
    balanceBefore: currentBalance,
    balanceAfter,
    referenceId: faker.helpers.maybe(() => randomUUID(), { probability: 0.5 }),
    performedByAdminId: faker.helpers.maybe(() => randomUUID(), { probability: 0.2 }),
    note: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.4 }),
    createdAt: faker.date.recent({ days: 90 }),
  };
}

/**
 * Create a credit limit history record
 */
function makeCreditLimitHistory(userId: string, adminId: string) {
  const previousLimit = faker.number.float({ min: 100, max: 5000, fractionDigits: 2 });
  const newLimit = faker.number.float({ min: 100, max: 5000, fractionDigits: 2 });

  return {
    id: randomUUID(),
    userId,
    previousLimit,
    newLimit,
    performedByAdminId: adminId,
    reason: faker.lorem.sentence(),
    createdAt: faker.date.recent({ days: 60 }),
  };
}

/**
 * Create a webhook configuration
 */
function makeWebhookConfig() {
  return {
    id: randomUUID(),
    url: faker.internet.url(),
    secretKey: faker.string.alphanumeric(32),
    events: ['transaction.created', 'balance.updated'],
    isActive: faker.datatype.boolean(),
    retryConfig: {
      maxAttempts: 3,
      backoffMs: 1000,
    },
  };
}

/**
 * Create a webhook delivery record
 */
function makeWebhookDelivery(webhookConfigId: string, eventId: string) {
  const status = faker.helpers.arrayElement(['pending', 'success', 'failed']);

  return {
    id: randomUUID(),
    webhookConfigId,
    eventId,
    eventType: 'transaction.created',
    payload: {
      userId: randomUUID(),
      amount: faker.number.float({ min: 1, max: 500, fractionDigits: 2 }),
      timestamp: new Date().toISOString(),
    },
    status,
    attempts: status === 'pending' ? 0 : faker.number.int({ min: 1, max: 3 }),
    lastAttemptAt: status === 'pending' ? null : faker.date.recent({ days: 1 }),
    responseStatusCode: status === 'success' ? 200 : status === 'failed' ? 500 : null,
    responseBody: status === 'success' ? '{"status":"ok"}' : status === 'failed' ? 'Internal Server Error' : null,
  };
}

/**
 * Create an event record
 */
function makeEvent(aggregateId: string) {
  return {
    id: randomUUID(),
    eventType: faker.helpers.arrayElement(['transaction.created', 'balance.updated', 'limit.changed']),
    aggregateId,
    aggregateType: 'UserBalance',
    payload: {
      timestamp: new Date().toISOString(),
      data: {
        amount: faker.number.float({ min: 1, max: 500, fractionDigits: 2 }),
      },
    },
    createdAt: faker.date.recent({ days: 30 }),
  };
}

// ============================================================================
// Main Seed Function
// ============================================================================

async function main() {
  console.log('🌱 Seeding user-credit database...\n');

  // Clean existing data
  console.log('🧹 Cleaning existing data...');
  await prisma.event.deleteMany();
  await prisma.webhookDelivery.deleteMany();
  await prisma.webhookConfig.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.creditLimitHistory.deleteMany();
  await prisma.userBalance.deleteMany();
  console.log('✅ Existing data cleared\n');

  // Create test user IDs (these would normally come from user-core service)
  const testUserIds = Array.from({ length: 10 }, () => randomUUID());
  const testAdminId = randomUUID();

  // ============================================================================
  // Seed User Balances
  // ============================================================================
  console.log('💰 Seeding user balances...');
  const userBalances = await Promise.all(
    testUserIds.map((userId) =>
      prisma.userBalance.create({
        data: makeUserBalance(userId),
      })
    )
  );
  console.log(`✅ Created ${userBalances.length} user balances\n`);

  // ============================================================================
  // Seed Transactions (5-10 per user)
  // ============================================================================
  console.log('💸 Seeding transactions...');
  let totalTransactions = 0;

  for (const userBalance of userBalances) {
    const transactionCount = faker.number.int({ min: 5, max: 10 });
    let currentBalance = parseFloat(userBalance.balance.toString());

    for (let i = 0; i < transactionCount; i++) {
      const transaction = makeTransaction(userBalance.userId, currentBalance);
      await prisma.transaction.create({ data: transaction });
      currentBalance = transaction.balanceAfter;
      totalTransactions++;
    }

    // Update final balance
    await prisma.userBalance.update({
      where: { userId: userBalance.userId },
      data: { balance: currentBalance },
    });
  }
  console.log(`✅ Created ${totalTransactions} transactions\n`);

  // ============================================================================
  // Seed Credit Limit History (2-3 per user)
  // ============================================================================
  console.log('📊 Seeding credit limit history...');
  let totalHistory = 0;

  for (const userBalance of userBalances) {
    const historyCount = faker.number.int({ min: 2, max: 3 });

    for (let i = 0; i < historyCount; i++) {
      await prisma.creditLimitHistory.create({
        data: makeCreditLimitHistory(userBalance.userId, testAdminId),
      });
      totalHistory++;
    }
  }
  console.log(`✅ Created ${totalHistory} credit limit history records\n`);

  // ============================================================================
  // Seed Webhook Configs (3)
  // ============================================================================
  console.log('🪝 Seeding webhook configurations...');
  const webhookConfigs = await Promise.all(
    Array.from({ length: 3 }, () =>
      prisma.webhookConfig.create({
        data: makeWebhookConfig(),
      })
    )
  );
  console.log(`✅ Created ${webhookConfigs.length} webhook configs\n`);

  // ============================================================================
  // Seed Webhook Deliveries (5 per config)
  // ============================================================================
  console.log('📨 Seeding webhook deliveries...');
  let totalDeliveries = 0;

  for (const config of webhookConfigs) {
    for (let i = 0; i < 5; i++) {
      await prisma.webhookDelivery.create({
        data: makeWebhookDelivery(config.id, randomUUID()),
      });
      totalDeliveries++;
    }
  }
  console.log(`✅ Created ${totalDeliveries} webhook deliveries\n`);

  // ============================================================================
  // Seed Events (20)
  // ============================================================================
  console.log('📝 Seeding events...');
  const events = await Promise.all(
    Array.from({ length: 20 }, () =>
      prisma.event.create({
        data: makeEvent(faker.helpers.arrayElement(testUserIds)),
      })
    )
  );
  console.log(`✅ Created ${events.length} events\n`);

  // ============================================================================
  // Summary
  // ============================================================================
  console.log('✅ Seeding completed successfully!\n');
  console.log('📊 Summary:');
  console.log(`  - User Balances: ${await prisma.userBalance.count()}`);
  console.log(`  - Transactions: ${await prisma.transaction.count()}`);
  console.log(`  - Credit Limit History: ${await prisma.creditLimitHistory.count()}`);
  console.log(`  - Webhook Configs: ${await prisma.webhookConfig.count()}`);
  console.log(`  - Webhook Deliveries: ${await prisma.webhookDelivery.count()}`);
  console.log(`  - Events: ${await prisma.event.count()}`);
  console.log('\n💡 Run "cd apps/user-credit/api && pnpm prisma studio" to view the data\n');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
