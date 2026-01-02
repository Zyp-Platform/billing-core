export interface CreditLimitHistory {
  id: string;
  user_id: string;
  previous_limit: number;
  new_limit: number;
  performed_by_admin_id: string;
  reason: string | null;
  created_at: Date;
}

export interface CreditLimitInfo {
  user_id: string;
  credit_limit: number;
  current_balance: number;
  available_credit: number;
  credit_used: number;
  credit_utilization_percent: number;
  total_available_funds: number;
  effective_minimum_balance: number;
  is_over_limit: boolean;
  overlimit_amount?: number;
}

export interface SetCreditLimitRequest {
  userId: string;
  creditLimit: number;
  reason: string;
  performedByAdminId: string;
}

export interface CreditLimitResponse {
  user_id: string;
  previous_limit: number;
  new_limit: number;
  current_balance: number;
  available_credit: number;
  total_available_funds: number;
  effective_minimum_balance: number;
  reason: string;
  performed_by_admin_id: string;
  updated_at: string;
}

export interface CreditLimitHistoryResponse {
  user_id: string;
  history: Array<{
    id: string;
    previous_limit: number;
    new_limit: number;
    performed_by_admin_id: string;
    reason: string | null;
    created_at: string;
  }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface UserWithCreditSummary {
  user_id: string;
  credit_limit: number;
  current_balance: number;
  available_credit: number;
  credit_used: number;
  credit_utilization_percent: number;
  is_over_limit: boolean;
  overlimit_amount?: number;
  limit_set_at: string;
}

export interface CreditListResponse {
  users: UserWithCreditSummary[];
  summary: {
    total_users_with_credit: number;
    total_credit_extended: number;
    total_credit_used: number;
    average_utilization: number;
    users_over_limit: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
