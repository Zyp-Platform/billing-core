-- Migration: Add credit limit support
-- Description: Add credit_limit column to user_balances and create credit_limit_history table

-- Add credit_limit column to user_balances
ALTER TABLE user_balances
ADD COLUMN credit_limit DECIMAL(20, 2) NOT NULL DEFAULT 0.00;

-- Add constraint to ensure credit_limit is non-negative
ALTER TABLE user_balances
ADD CONSTRAINT credit_limit_non_negative CHECK (credit_limit >= 0);

-- Create index for users with credit
CREATE INDEX idx_user_balances_credit ON user_balances(credit_limit)
WHERE credit_limit > 0;

-- Create credit limit history table
CREATE TABLE credit_limit_history (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    previous_limit DECIMAL(20, 2) NOT NULL,
    new_limit DECIMAL(20, 2) NOT NULL,
    performed_by_admin_id VARCHAR(255) NOT NULL,
    reason TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_credit_history_user FOREIGN KEY (user_id) REFERENCES user_balances(user_id) ON DELETE CASCADE
);

-- Create indexes for credit_limit_history
CREATE INDEX idx_credit_history_user ON credit_limit_history(user_id, created_at DESC);
CREATE INDEX idx_credit_history_admin ON credit_limit_history(performed_by_admin_id, created_at DESC);
CREATE INDEX idx_credit_history_created ON credit_limit_history(created_at DESC);
