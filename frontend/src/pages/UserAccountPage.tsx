import React, { useState, useCallback, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import { usePolling } from '../hooks/usePolling';
import { useAuthStore } from '@zyp/auth-store';
import { Transaction } from '../types';
import { UserProfile } from '../components/UserProfile';
import { CreditLimitManagement } from '../components/CreditLimitManagement';
import { TransactionHistory } from '../components/TransactionHistory';
import { AdminTransactionForm } from '../components/AdminTransactionForm';

interface UserAccountPageProps {
  userRole: 'user' | 'admin' | null;
  currentUser: string;
}

export const UserAccountPage: React.FC<UserAccountPageProps> = ({ userRole, currentUser }) => {
  const { userId } = useParams<{ userId: string }>();
  const { accessToken } = useAuthStore();

  // Use userId from URL if admin, otherwise use currentUser
  const targetUserId = userRole === 'admin' && userId ? userId : currentUser;

  const [balance, setBalance] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pagination, setPagination] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [pollingEnabled] = useState(true);
  const [creditLimit, setCreditLimit] = useState(0);

  // Inject auth token into API service whenever it changes
  useEffect(() => {
    if (accessToken) {
      if (userRole === 'admin') {
        apiService.setAdminToken(accessToken);
      } else {
        apiService.setUserToken(accessToken);
      }
    }
  }, [accessToken, userRole]);

  const fetchTransactions = useCallback(
    async (page: number = 1) => {
      if (!targetUserId) return;

      setLoading(true);
      try {
        let data;
        if (userRole === 'admin' && userId) {
          data = await apiService.getUserTransactions(targetUserId, page, 20);
        } else {
          data = await apiService.getTransactionHistory(page, 20);
        }
        setTransactions(data.transactions);
        setPagination(data.pagination);
        setCurrentPage(page);
      } catch (error) {
        console.error('Failed to fetch transactions:', error);
      } finally {
        setLoading(false);
      }
    },
    [targetUserId, userRole, userId]
  );

  const fetchAll = useCallback(async () => {
    if (!targetUserId) return;

    setLoading(true);
    try {
      const [balanceData, transactionsData, creditData] = await Promise.all([
        userRole === 'admin' && userId
          ? apiService.getUserBalance(targetUserId)
          : apiService.getBalance(),
        userRole === 'admin' && userId
          ? apiService.getUserTransactions(targetUserId, currentPage, 20)
          : apiService.getTransactionHistory(currentPage, 20),
        apiService.getCreditLimit(targetUserId).catch(() => null),
      ]);

      setBalance(balanceData.balance);
      setLastUpdated(balanceData.updated_at);
      setTransactions(transactionsData.transactions);
      setPagination(transactionsData.pagination);
      setCreditLimit(creditData?.credit_limit || 0);
    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }, [targetUserId, currentPage, userRole, userId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  usePolling(fetchAll, 3000, pollingEnabled);

  const handleTransactionSuccess = () => {
    fetchAll();
  };

  const handlePageChange = (page: number) => {
    fetchTransactions(page);
  };

  if (!targetUserId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 pt-16 pb-20">
        <div className="text-center">
          <p className="text-gray-600">No user selected</p>
          <Link to="/core/user-core/public/auth/login" className="text-blue-600 hover:text-blue-700 mt-2 inline-block">
            Return to login
          </Link>
        </div>
      </div>
    );
  }

  const isAdmin = userRole === 'admin';
  const isViewingOtherUser = isAdmin && userId && userId !== currentUser;

  return (
    <div className="min-h-screen bg-gray-50 pt-16 pb-20">
      {/* Mobile-First Container */}
      <div className="max-w-7xl mx-auto">
        {/* Back Navigation (Admin viewing other user) */}
        {isViewingOtherUser && (
          <div className="bg-white border-b border-gray-200 px-4 py-3 lg:px-6 lg:py-4">
            <Link
              to="/core/billing-core/admin"
              className="inline-flex items-center text-purple-600 hover:text-purple-700 font-medium text-sm"
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back to Dashboard
            </Link>
          </div>
        )}

        {/* User Profile Header - Sticky on Mobile */}
        <div className="lg:p-6">
          <div className="lg:mb-6">
            <UserProfile
              userId={targetUserId}
              balance={balance}
              lastUpdated={lastUpdated}
              creditLimit={creditLimit}
              isSticky={true}
            />
          </div>

          {/* Main Content Grid */}
          <div className="space-y-4 p-4 lg:p-0 lg:space-y-6">
            {/* Admin Controls - Collapsible */}
            {isAdmin && (
              <div className="space-y-4 lg:space-y-6">
                {/* Credit Limit Management */}
                <CreditLimitManagement
                  userId={targetUserId}
                  currentCreditLimit={creditLimit}
                  currentBalance={parseFloat(balance || '0')}
                  onSuccess={handleTransactionSuccess}
                />

                {/* Admin Transaction Form */}
                <AdminTransactionForm userId={targetUserId} onSuccess={handleTransactionSuccess} />
              </div>
            )}

            {/* Transaction History - Primary Focus */}
            <div className="lg:mt-8">
              <TransactionHistory
                transactions={transactions}
                loading={loading}
                pagination={pagination}
                onPageChange={handlePageChange}
              />
            </div>
          </div>

          {/* Auto-refresh Notice - Hidden on Mobile, Subtle on Desktop */}
          <div className="hidden lg:block mt-6 mx-4 lg:mx-0">
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 flex items-center space-x-2">
              <svg
                className="w-4 h-4 text-blue-600 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-sm text-blue-800">
                <strong>Auto-refresh:</strong> Data updates every 3 seconds
              </p>
            </div>
          </div>

          {/* Mobile Spacing */}
          <div className="h-6 lg:hidden"></div>
        </div>
      </div>
    </div>
  );
};
