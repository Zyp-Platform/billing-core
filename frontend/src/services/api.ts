import axios, { AxiosInstance } from 'axios';
import {
  Balance,
  TransactionHistoryResponse,
  CreatePurchaseRequest,
  AdminTransactionRequest,
  Transaction,
  UserAccount,
} from '../types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const API_URL = (typeof process !== 'undefined' && process.env?.REACT_APP_API_URL) || '/api';
const API_BASE = `${API_URL}/v1/credits`;

class ApiService {
  private client: AxiosInstance;
  private userToken: string = '';
  private adminToken: string = '';

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  setUserToken(token: string) {
    this.userToken = token;
  }

  setAdminToken(token: string) {
    this.adminToken = token;
  }

  // User endpoints
  async getBalance(): Promise<Balance> {
    const response = await this.client.get<Balance>('/me/balance', {
      headers: { Authorization: `Bearer ${this.userToken}` },
    });
    return response.data;
  }

  async getTransactionHistory(
    page: number = 1,
    limit: number = 10
  ): Promise<TransactionHistoryResponse> {
    const response = await this.client.get<TransactionHistoryResponse>('/me/transactions', {
      headers: { Authorization: `Bearer ${this.userToken}` },
      params: { page, limit },
    });
    return response.data;
  }

  async createPurchase(request: CreatePurchaseRequest): Promise<Transaction> {
    const response = await this.client.post<Transaction>(
      '/me/purchase',
      {
        amount: parseFloat(request.amount),
        idempotency_key: request.idempotency_key,
        reference_id: request.reference_id,
        note: request.note,
      },
      {
        headers: { Authorization: `Bearer ${this.userToken}` },
      }
    );
    return response.data;
  }

  // Admin endpoints
  async adminAdjust(userId: string, request: AdminTransactionRequest): Promise<Transaction> {
    const response = await this.client.post<Transaction>(
      `/admin/users/${userId}/credits`,
      {
        amount: parseFloat(request.amount),
        transaction_type: 'ADJUSTMENT',
        idempotency_key: request.idempotency_key,
        reference_id: request.reference_id,
        note: request.note,
        performed_by_admin_id: 'admin_001',
      },
      {
        headers: { Authorization: `Bearer ${this.adminToken}` },
      }
    );
    return response.data;
  }

  async adminBonus(userId: string, request: AdminTransactionRequest): Promise<Transaction> {
    const response = await this.client.post<Transaction>(
      `/admin/users/${userId}/credits`,
      {
        amount: parseFloat(request.amount),
        transaction_type: 'BONUS',
        idempotency_key: request.idempotency_key,
        reference_id: request.reference_id,
        note: request.note,
        performed_by_admin_id: 'admin_001',
      },
      {
        headers: { Authorization: `Bearer ${this.adminToken}` },
      }
    );
    return response.data;
  }

  async adminPenalty(userId: string, request: AdminTransactionRequest): Promise<Transaction> {
    const response = await this.client.post<Transaction>(
      `/admin/users/${userId}/debits`,
      {
        amount: parseFloat(request.amount),
        transaction_type: 'PENALTY',
        idempotency_key: request.idempotency_key,
        reference_id: request.reference_id,
        note: request.note,
        performed_by_admin_id: 'admin_001',
      },
      {
        headers: { Authorization: `Bearer ${this.adminToken}` },
      }
    );
    return response.data;
  }

  async adminRefund(userId: string, request: AdminTransactionRequest): Promise<Transaction> {
    const response = await this.client.post<Transaction>(
      `/admin/users/${userId}/credits`,
      {
        amount: parseFloat(request.amount),
        transaction_type: 'REFUND',
        idempotency_key: request.idempotency_key,
        reference_id: request.reference_id,
        note: request.note,
        performed_by_admin_id: 'admin_001',
      },
      {
        headers: { Authorization: `Bearer ${this.adminToken}` },
      }
    );
    return response.data;
  }

  async adminCorrect(userId: string, request: AdminTransactionRequest): Promise<Transaction> {
    const response = await this.client.post<Transaction>(
      `/admin/users/${userId}/credits`,
      {
        amount: parseFloat(request.amount),
        transaction_type: 'ADMIN_CORRECTION',
        idempotency_key: request.idempotency_key,
        reference_id: request.reference_id,
        note: request.note,
        performed_by_admin_id: 'admin_001',
      },
      {
        headers: { Authorization: `Bearer ${this.adminToken}` },
      }
    );
    return response.data;
  }

  // Credit limit endpoints
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getCreditLimit(userId: string): Promise<any> {
    const response = await this.client.get(`/credit-limits/users/${userId}`, {
      headers: { Authorization: `Bearer ${this.adminToken}` },
    });
    return response.data;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async setCreditLimit(userId: string, creditLimit: number, reason: string): Promise<any> {
    const response = await this.client.post(
      `/credit-limits/users/${userId}`,
      {
        credit_limit: creditLimit,
        reason,
        performed_by_admin_id: 'admin_001',
      },
      {
        headers: { Authorization: `Bearer ${this.adminToken}` },
      }
    );
    return response.data;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async removeCreditLimit(userId: string, reason: string, force: boolean = false): Promise<any> {
    const response = await this.client.delete(`/credit-limits/users/${userId}`, {
      data: {
        reason,
        performed_by_admin_id: 'admin_001',
        force,
      },
      headers: { Authorization: `Bearer ${this.adminToken}` },
    });
    return response.data;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async listUsersWithCredit(minUtilization?: number): Promise<any> {
    const params = minUtilization !== undefined ? { min_utilization: minUtilization } : {};
    const response = await this.client.get('/credit-limits/users', {
      params,
      headers: { Authorization: `Bearer ${this.adminToken}` },
    });
    return response.data;
  }

  // Admin - Get all user accounts
  async getAllUserAccounts(): Promise<UserAccount[]> {
    const response = await this.client.get<UserAccount[]>('/admin/users/balances', {
      headers: { Authorization: `Bearer ${this.adminToken}` },
    });
    return response.data;
  }

  // Admin - Get user balance by ID
  async getUserBalance(userId: string): Promise<Balance> {
    const response = await this.client.get<Balance>(`/admin/users/${userId}/balance`, {
      headers: { Authorization: `Bearer ${this.adminToken}` },
    });
    return response.data;
  }

  // Admin - Get user transactions
  async getUserTransactions(
    userId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<TransactionHistoryResponse> {
    const response = await this.client.get<TransactionHistoryResponse>(
      `/admin/users/${userId}/transactions`,
      {
        headers: { Authorization: `Bearer ${this.adminToken}` },
        params: { page, limit },
      }
    );
    return response.data;
  }
}

export const apiService = new ApiService();
