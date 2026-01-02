import { Balance, TransactionHistoryResponse, CreatePurchaseRequest, AdminTransactionRequest, Transaction, UserAccount } from '../types';
declare class ApiService {
    private client;
    private userToken;
    private adminToken;
    constructor();
    setUserToken(token: string): void;
    setAdminToken(token: string): void;
    getBalance(): Promise<Balance>;
    getTransactionHistory(page?: number, limit?: number): Promise<TransactionHistoryResponse>;
    createPurchase(request: CreatePurchaseRequest): Promise<Transaction>;
    adminAdjust(userId: string, request: AdminTransactionRequest): Promise<Transaction>;
    adminBonus(userId: string, request: AdminTransactionRequest): Promise<Transaction>;
    adminPenalty(userId: string, request: AdminTransactionRequest): Promise<Transaction>;
    adminRefund(userId: string, request: AdminTransactionRequest): Promise<Transaction>;
    adminCorrect(userId: string, request: AdminTransactionRequest): Promise<Transaction>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getCreditLimit(userId: string): Promise<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setCreditLimit(userId: string, creditLimit: number, reason: string): Promise<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    removeCreditLimit(userId: string, reason: string, force?: boolean): Promise<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    listUsersWithCredit(minUtilization?: number): Promise<any>;
    getAllUserAccounts(): Promise<UserAccount[]>;
    getUserBalance(userId: string): Promise<Balance>;
    getUserTransactions(userId: string, page?: number, limit?: number): Promise<TransactionHistoryResponse>;
}
export declare const apiService: ApiService;
export {};
//# sourceMappingURL=api.d.ts.map