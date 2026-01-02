/*
  Warnings:

  - The primary key for the `user_balances` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- DropForeignKey
ALTER TABLE "credit_limit_history" DROP CONSTRAINT "credit_limit_history_user_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT "transactions_user_id_fkey";

-- AlterTable
ALTER TABLE "credit_limit_history" ALTER COLUMN "user_id" SET DATA TYPE TEXT,
ALTER COLUMN "performed_by_admin_id" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "transactions" ALTER COLUMN "user_id" SET DATA TYPE TEXT,
ALTER COLUMN "performed_by_admin_id" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "user_balances" DROP CONSTRAINT "user_balances_pkey",
ALTER COLUMN "user_id" SET DATA TYPE TEXT,
ADD CONSTRAINT "user_balances_pkey" PRIMARY KEY ("user_id");

-- CreateIndex
CREATE INDEX "idx_webhook_configs_active" ON "webhook_configs"("is_active");

-- CreateIndex
CREATE INDEX "idx_webhook_deliveries_config" ON "webhook_deliveries"("webhook_config_id");

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_userbalance_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_balances"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credit_limit_history" ADD CONSTRAINT "credit_limit_history_userbalance_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_balances"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
