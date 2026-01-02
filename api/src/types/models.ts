import type { Decimal } from 'decimal.js';
import type { EventType, WebhookDeliveryStatus } from './enums.js';

export interface UserBalance {
  userId: string;
  balance: string;
  creditLimit: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

export interface Transaction {
  id: string;
  idempotencyKey: string;
  userId: string;
  transactionType: string;
  amount: string | Decimal;
  balanceBefore: string | Decimal;
  balanceAfter: string | Decimal;
  referenceId?: string | null;
  performedByAdminId?: string | null;
  note?: string | null;
  createdAt: Date;
}

export interface WebhookConfig {
  id: string;
  url: string;
  secretKey: string;
  events: EventType[];
  isActive: boolean;
  retryConfig?: {
    maxRetries: number;
    backoffSeconds: number[];
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface WebhookDelivery {
  id: string;
  webhookConfigId: string;
  eventId: string;
  eventType: EventType;
  payload: Record<string, unknown>;
  status: WebhookDeliveryStatus;
  attempts: number;
  lastAttemptAt?: Date;
  responseStatusCode?: number;
  responseBody?: string;
  createdAt: Date;
}

export interface Event {
  id: string;
  eventType: EventType;
  aggregateId: string;
  aggregateType: string;
  payload: Record<string, unknown>;
  createdAt: Date;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}
