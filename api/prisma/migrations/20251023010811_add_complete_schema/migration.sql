/*
  Warnings:

  - You are about to drop the `users` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "users";

-- CreateTable
CREATE TABLE "user_balances" (
    "user_id" VARCHAR(255) NOT NULL,
    "balance" DECIMAL(20,2) NOT NULL DEFAULT 0.00,
    "credit_limit" DECIMAL(20,2) NOT NULL DEFAULT 0.00,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "user_balances_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" VARCHAR(36) NOT NULL,
    "idempotency_key" VARCHAR(255) NOT NULL,
    "user_id" VARCHAR(255) NOT NULL,
    "transaction_type" VARCHAR(50) NOT NULL,
    "amount" DECIMAL(20,2) NOT NULL,
    "balance_before" DECIMAL(20,2) NOT NULL,
    "balance_after" DECIMAL(20,2) NOT NULL,
    "reference_id" VARCHAR(255),
    "performed_by_admin_id" VARCHAR(255),
    "note" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "credit_limit_history" (
    "id" VARCHAR(36) NOT NULL,
    "user_id" VARCHAR(255) NOT NULL,
    "previous_limit" DECIMAL(20,2) NOT NULL,
    "new_limit" DECIMAL(20,2) NOT NULL,
    "performed_by_admin_id" VARCHAR(255) NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "credit_limit_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "webhook_configs" (
    "id" VARCHAR(36) NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "secret_key" VARCHAR(255) NOT NULL,
    "events" JSONB NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "retry_config" JSONB,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "webhook_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "webhook_deliveries" (
    "id" VARCHAR(36) NOT NULL,
    "webhook_config_id" VARCHAR(36) NOT NULL,
    "event_id" VARCHAR(36) NOT NULL,
    "event_type" VARCHAR(50) NOT NULL,
    "payload" JSONB NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_attempt_at" TIMESTAMP(6),
    "response_status_code" INTEGER,
    "response_body" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "webhook_deliveries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" VARCHAR(36) NOT NULL,
    "event_type" VARCHAR(50) NOT NULL,
    "aggregate_id" VARCHAR(255) NOT NULL,
    "aggregate_type" VARCHAR(50) NOT NULL,
    "payload" JSONB NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_user_balances_updated" ON "user_balances"("updated_at");

-- CreateIndex
CREATE INDEX "idx_user_balances_credit" ON "user_balances"("credit_limit");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_idempotency_key_key" ON "transactions"("idempotency_key");

-- CreateIndex
CREATE INDEX "idx_transactions_user" ON "transactions"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_transactions_type" ON "transactions"("transaction_type", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_transactions_admin" ON "transactions"("performed_by_admin_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_transactions_reference" ON "transactions"("reference_id");

-- CreateIndex
CREATE INDEX "idx_transactions_created" ON "transactions"("created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_credit_history_user" ON "credit_limit_history"("user_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_credit_history_admin" ON "credit_limit_history"("performed_by_admin_id", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_credit_history_created" ON "credit_limit_history"("created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_webhook_deliveries_status" ON "webhook_deliveries"("status", "created_at");

-- CreateIndex
CREATE INDEX "idx_webhook_deliveries_event" ON "webhook_deliveries"("event_id");

-- CreateIndex
CREATE INDEX "idx_events_type" ON "events"("event_type", "created_at" DESC);

-- CreateIndex
CREATE INDEX "idx_events_aggregate" ON "events"("aggregate_id", "created_at" DESC);

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_balances"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credit_limit_history" ADD CONSTRAINT "credit_limit_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_balances"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "webhook_deliveries" ADD CONSTRAINT "webhook_deliveries_webhook_config_id_fkey" FOREIGN KEY ("webhook_config_id") REFERENCES "webhook_configs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
