export interface User {
    user_id: string;
    balance: string;
}
export interface Balance {
    balance: string;
    currency: string;
    updated_at: string;
}
export interface Transaction {
    id: string;
    user_id: string;
    transaction_type: 'PURCHASE' | 'BONUS' | 'REFUND' | 'PENALTY' | 'ADJUSTMENT' | 'ADMIN_CORRECTION';
    amount: string;
    balance_before: string;
    balance_after: string;
    reference_id?: string;
    note?: string;
    created_at: string;
    idempotency_key: string;
    performed_by_admin_id?: string;
}
export interface TransactionHistoryResponse {
    transactions: Transaction[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}
export interface CreatePurchaseRequest {
    amount: string;
    idempotency_key: string;
    reference_id?: string;
    note?: string;
}
export interface AdminTransactionRequest {
    amount: string;
    idempotency_key: string;
    reference_id?: string;
    note?: string;
}
export type TransactionType = 'ADJUSTMENT' | 'BONUS' | 'PENALTY' | 'REFUND' | 'ADMIN_CORRECTION';
export interface UserAccount {
    user_id: string;
    balance: string;
    credit_limit?: number;
    updated_at: string;
    version: number;
}
export interface CreditLimitInfo {
    user_id: string;
    current_balance: number;
    credit_limit: number;
    available_credit: number;
    credit_used: number;
    credit_utilization_percent: number;
    effective_minimum_balance: number;
    total_available_funds: number;
    is_over_limit: boolean;
    overlimit_amount?: number;
}
//# sourceMappingURL=index.d.ts.map