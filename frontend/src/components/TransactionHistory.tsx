import React, { useState } from 'react';
import { Transaction } from '../types';

interface TransactionHistoryProps {
  transactions: Transaction[];
  loading: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  } | null;
  onPageChange: (page: number) => void;
}

type FilterType = 'all' | 'credits' | 'debits';

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  transactions,
  loading,
  pagination,
  onPageChange,
}) => {
  const [filter, setFilter] = useState<FilterType>('all');

  const formatCurrency = (amount: string) => {
    return `$${parseFloat(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatFullDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      PURCHASE: 'bg-red-100 text-red-800 border-red-200',
      BONUS: 'bg-green-100 text-green-800 border-green-200',
      REFUND: 'bg-blue-100 text-blue-800 border-blue-200',
      PENALTY: 'bg-orange-100 text-orange-800 border-orange-200',
      ADJUSTMENT: 'bg-purple-100 text-purple-800 border-purple-200',
      ADMIN_CORRECTION: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    };
    return colors[type] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getTypeIcon = (type: string): React.ReactElement => {
    const icons: Record<string, React.ReactElement> = {
      PURCHASE: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      ),
      BONUS: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      REFUND: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
          />
        </svg>
      ),
      PENALTY: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      ),
      ADJUSTMENT: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
          />
        </svg>
      ),
      ADMIN_CORRECTION: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      ),
    };
    return icons[type] || icons.ADJUSTMENT;
  };

  const isCredit = (transaction: Transaction) => {
    return (
      ['BONUS', 'REFUND', 'ADMIN_CORRECTION'].includes(transaction.transaction_type) ||
      (transaction.transaction_type === 'ADJUSTMENT' && parseFloat(transaction.amount) > 0)
    );
  };

  const isDebit = (transaction: Transaction) => {
    return (
      transaction.transaction_type === 'PURCHASE' ||
      transaction.transaction_type === 'PENALTY' ||
      (transaction.transaction_type === 'ADJUSTMENT' && parseFloat(transaction.amount) < 0)
    );
  };

  const filteredTransactions = transactions.filter((transaction) => {
    if (filter === 'all') return true;
    if (filter === 'credits') return isCredit(transaction);
    if (filter === 'debits') return isDebit(transaction);
    return true;
  });

  return (
    <div data-testid="transaction-list" className="bg-white shadow-md rounded-lg overflow-hidden">
      {/* Header */}
      <div className="px-4 py-4 lg:px-6 lg:py-5 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Transaction History</h2>
            {pagination && (
              <p className="text-sm text-gray-500 mt-1">
                Showing {filteredTransactions.length} of {pagination.total} transactions
              </p>
            )}
          </div>

          {/* Quick Filters */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors min-h-[44px] ${
                filter === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('credits')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors min-h-[44px] ${
                filter === 'credits'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Credits
            </button>
            <button
              onClick={() => setFilter('debits')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors min-h-[44px] ${
                filter === 'debits'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Debits
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && transactions.length === 0 && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="text-gray-500 mt-3">Loading transactions...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredTransactions.length === 0 && (
        <div className="text-center py-12">
          <svg
            className="w-16 h-16 text-gray-400 mx-auto mb-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p className="text-gray-500">No transactions found</p>
        </div>
      )}

      {/* Mobile: Card Layout */}
      {filteredTransactions.length > 0 && (
        <div className="lg:hidden">
          <div className="divide-y divide-gray-200">
            {filteredTransactions.map((transaction) => {
              const amountValue = parseFloat(transaction.amount);
              const isPositive = amountValue > 0;

              return (
                <div
                  key={transaction.id}
                  className="px-4 py-4 hover:bg-gray-50 active:bg-gray-100 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2 flex-1 min-w-0">
                      <div
                        className={`flex-shrink-0 p-1.5 rounded-lg border ${getTypeColor(transaction.transaction_type)}`}
                      >
                        {getTypeIcon(transaction.transaction_type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${getTypeColor(transaction.transaction_type)}`}
                        >
                          {transaction.transaction_type}
                        </span>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {formatDate(transaction.created_at)}
                        </p>
                      </div>
                    </div>
                    <div
                      className={`text-right font-bold text-lg ${isPositive ? 'text-green-600' : 'text-red-600'}`}
                    >
                      {isPositive ? '+' : ''}
                      {formatCurrency(transaction.amount)}
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs text-gray-600 mt-2 pt-2 border-t border-gray-100">
                    <div className="flex space-x-3">
                      <span>
                        Before:{' '}
                        <span className="font-medium">
                          {formatCurrency(transaction.balance_before)}
                        </span>
                      </span>
                      <span>
                        After:{' '}
                        <span className="font-medium">
                          {formatCurrency(transaction.balance_after)}
                        </span>
                      </span>
                    </div>
                  </div>

                  {transaction.note && (
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2">{transaction.note}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Desktop: Dense Table Layout */}
      {filteredTransactions.length > 0 && (
        <div className="hidden lg:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Before
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  After
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Note
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransactions.map((transaction) => {
                const amountValue = parseFloat(transaction.amount);
                const isPositive = amountValue > 0;

                return (
                  <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm whitespace-nowrap">
                      <div className="text-gray-900">{formatDate(transaction.created_at)}</div>
                      <div className="text-gray-400 text-xs">
                        {formatFullDate(transaction.created_at)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center space-x-2">
                        <div
                          className={`p-1 rounded border ${getTypeColor(transaction.transaction_type)}`}
                        >
                          {getTypeIcon(transaction.transaction_type)}
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getTypeColor(transaction.transaction_type)}`}
                        >
                          {transaction.transaction_type}
                        </span>
                      </div>
                    </td>
                    <td
                      className={`px-4 py-3 text-sm text-right font-bold whitespace-nowrap ${isPositive ? 'text-green-600' : 'text-red-600'}`}
                    >
                      {isPositive ? '+' : ''}
                      {formatCurrency(transaction.amount)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-gray-600 whitespace-nowrap">
                      {formatCurrency(transaction.balance_before)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-gray-900 font-medium whitespace-nowrap">
                      {formatCurrency(transaction.balance_after)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                      {transaction.note || '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="px-4 py-4 lg:px-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-sm text-gray-700">
            Page <span className="font-semibold">{pagination.page}</span> of{' '}
            <span className="font-semibold">{pagination.pages}</span>
            <span className="hidden sm:inline"> ({pagination.total} total)</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(1)}
              disabled={pagination.page === 1}
              className="px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
            >
              First
            </button>
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
            >
              Previous
            </button>
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
            >
              Next
            </button>
            <button
              onClick={() => onPageChange(pagination.pages)}
              disabled={pagination.page === pagination.pages}
              className="px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
            >
              Last
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
