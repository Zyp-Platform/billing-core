/**
 * UserHome - Main dashboard for authenticated users
 *
 * Core SPA entry point for billing-core.
 * Displayed when user is authenticated with user role.
 */

import { useState, useCallback, useEffect } from 'react';
import type { DashboardProps } from './types';
import { apiService } from '@/services/api';
import { usePolling } from '@/hooks/usePolling';
import { UserProfile } from '@/components/UserProfile';
import { TransactionHistory } from '@/components/TransactionHistory';
import type { Transaction } from '@/types';

export function UserHome({ user, onNavigate, theme, communityId }: DashboardProps) {
  const [balance, setBalance] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<{ total: number; page: number; limit: number; pages: number } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [creditLimit, setCreditLimit] = useState(0);

  const userId = user?.id || '';

  const fetchAll = useCallback(async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const [balanceData, transactionsData, creditData] = await Promise.all([
        apiService.getBalance(),
        apiService.getTransactionHistory(currentPage, 20),
        apiService.getCreditLimit(userId).catch(() => null),
      ]);

      setBalance(balanceData.balance);
      setLastUpdated(balanceData.updated_at);
      setTransactions(transactionsData.transactions);
      setPagination(transactionsData.pagination);
      setCreditLimit(creditData?.credit_limit || 0);
    } catch (err) {
      console.error('Failed to load billing data:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, currentPage]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  usePolling(fetchAll, 30000, true); // Poll every 30 seconds

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (!user) {
    return (
      <div
        data-testid="dashboard-container"
        className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}
      >
        <div className="text-center">
          <p className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>
            Please sign in to view your billing information.
          </p>
          <button
            onClick={() => onNavigate('/core/user-core/public/auth/login')}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="dashboard-container"
      data-community-id={communityId}
      className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}
    >
      <div className="max-w-7xl mx-auto">
        {/* User Profile Header */}
        <div className="p-4 lg:p-6">
          <div className="mb-6">
            <UserProfile
              userId={userId}
              balance={balance}
              lastUpdated={lastUpdated}
              creditLimit={creditLimit}
              isSticky={false}
            />
          </div>

          {/* Quick Actions */}
          <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 ${theme === 'dark' ? 'text-white' : ''}`}>
            <button
              onClick={() => onNavigate('/core/billing-core/user/credits')}
              className={`p-4 rounded-lg text-left transition-colors ${
                theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'
              } shadow-sm`}
            >
              <div className="text-2xl mb-2">💳</div>
              <div className="font-medium">Buy Credits</div>
              <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                Add to balance
              </div>
            </button>

            <button
              onClick={() => onNavigate('/core/billing-core/user/usage')}
              className={`p-4 rounded-lg text-left transition-colors ${
                theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'
              } shadow-sm`}
            >
              <div className="text-2xl mb-2">📊</div>
              <div className="font-medium">Usage</div>
              <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                View usage stats
              </div>
            </button>

            <button
              onClick={() => onNavigate('/core/billing-core/user/subscription')}
              className={`p-4 rounded-lg text-left transition-colors ${
                theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'
              } shadow-sm`}
            >
              <div className="text-2xl mb-2">📦</div>
              <div className="font-medium">Subscription</div>
              <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                Manage plan
              </div>
            </button>

            <button
              onClick={() => onNavigate('/core/billing-core/user/invoices')}
              className={`p-4 rounded-lg text-left transition-colors ${
                theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'
              } shadow-sm`}
            >
              <div className="text-2xl mb-2">🧾</div>
              <div className="font-medium">Invoices</div>
              <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                View receipts
              </div>
            </button>
          </div>

          {/* Transaction History */}
          <div className="mt-8">
            <TransactionHistory
              transactions={transactions}
              loading={loading}
              pagination={pagination}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserHome;
