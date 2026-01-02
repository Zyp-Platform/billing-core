import React from 'react';

interface UserProfileProps {
  userId: string;
  balance: string | null;
  lastUpdated: string | null;
  creditLimit: number;
  isSticky?: boolean;
}

export const UserProfile: React.FC<UserProfileProps> = ({
  userId,
  balance,
  lastUpdated,
  creditLimit,
  isSticky = false,
}) => {
  const formatCurrency = (amount: string | null) => {
    if (!amount) return '$0.00';
    return `$${parseFloat(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (timestamp: string | null) => {
    if (!timestamp) return 'Never';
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

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getAccountStatus = () => {
    if (!balance) return { status: 'Unknown', color: 'bg-gray-100 text-gray-800' };

    const balanceValue = parseFloat(balance);

    if (balanceValue < 0) {
      if (creditLimit > 0 && Math.abs(balanceValue) <= creditLimit) {
        return { status: 'Credit Used', color: 'bg-yellow-100 text-yellow-800' };
      }
      return { status: 'Over Limit', color: 'bg-red-100 text-red-800' };
    }

    return { status: 'Active', color: 'bg-green-100 text-green-800' };
  };

  const accountStatus = getAccountStatus();
  const balanceValue = parseFloat(balance || '0');
  const isNegative = balanceValue < 0;

  return (
    <div className={`bg-white shadow-lg rounded-lg ${isSticky ? 'sticky top-0 z-10' : ''}`}>
      {/* Mobile: Compact Profile Header */}
      <div className="lg:hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-t-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-indigo-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-white text-xs font-medium opacity-90">User ID</p>
                <p className="text-white text-sm font-semibold">{userId}</p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${accountStatus.color}`}
            >
              {accountStatus.status}
            </span>
          </div>

          {/* Balance - Large and Prominent */}
          <div className="text-center py-3 bg-white bg-opacity-10 rounded-lg backdrop-blur-sm">
            <p className="text-white text-xs font-medium opacity-90 mb-1">Current Balance</p>
            <p className={`text-3xl font-bold ${isNegative ? 'text-red-200' : 'text-white'}`}>
              {formatCurrency(balance)}
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="text-center text-sm py-3 px-2">
          <p className="text-gray-500 text-xs">Last Activity</p>
          <p className="text-gray-900 font-semibold">{formatDate(lastUpdated)}</p>
        </div>
      </div>

      {/* Desktop: Full Profile Card */}
      <div className="hidden lg:block p-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{userId}</h2>
              <p className="text-gray-500 text-sm">User Account</p>
            </div>
          </div>
          <span className={`px-3 py-1.5 rounded-full text-sm font-semibold ${accountStatus.color}`}>
            {accountStatus.status}
          </span>
        </div>

        {/* Balance Display */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-6 mb-4">
          <p className="text-gray-600 text-sm font-medium mb-2">Current Balance</p>
          <p className={`text-5xl font-bold ${isNegative ? 'text-red-600' : 'text-gray-900'}`}>
            {formatCurrency(balance)}
          </p>
        </div>

        {/* Account Details */}
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-gray-500 font-medium mb-1">Last Activity</p>
          <p className="text-gray-900 font-semibold">{formatDate(lastUpdated)}</p>
          <p className="text-gray-400 text-xs mt-0.5">
            {lastUpdated ? new Date(lastUpdated).toLocaleString() : 'N/A'}
          </p>
        </div>
      </div>
    </div>
  );
};
