import type { TransactionType } from './enums.js';

export interface AddCreditsRequest {
  amount: number;
  transaction_type: TransactionType;
  idempotency_key: string;
  reference_id?: string;
  note?: string;
  performed_by_admin_id: string;
}

export interface RemoveCreditsRequest {
  amount: number;
  transaction_type: TransactionType;
  idempotency_key: string;
  reference_id?: string;
  note?: string;
  performed_by_admin_id: string;
}

export interface InitializeBalanceRequest {
  initial_balance: number;
  idempotency_key: string;
  performed_by_admin_id: string;
}

export interface TransactionQueryParams {
  page?: number;
  limit?: number;
  transaction_type?: TransactionType;
  start_date?: string;
  end_date?: string;
  reference_id?: string;
}

export interface BalanceResponse {
  user_id: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface TransactionResponse {
  transaction_id: string;
  user_id: string;
  transaction_type: TransactionType;
  amount: number;
  balance_before: number;
  balance_after: number;
  reference_id?: string;
  performed_by_admin_id?: string;
  note?: string;
  created_at: string;
}

export interface TransactionListResponse {
  user_id: string;
  transactions: TransactionResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface WebhookConfigRequest {
  url: string;
  secret_key: string;
  events: string[];
  retry_config?: {
    max_retries: number;
    backoff_seconds: number[];
  };
}

export interface WebhookConfigResponse {
  webhook_id: string;
  url: string;
  events: string[];
  is_active: boolean;
  created_at: string;
}
