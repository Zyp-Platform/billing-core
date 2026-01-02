import React from 'react';

interface BalanceCardProps {
  balance: string | null;
  lastUpdated: string | null;
  loading: boolean;
  onRefresh: () => void;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  balance,
  lastUpdated,
  loading,
  onRefresh,
}) => {
  const formatCurrency = (amount: string | null) => {
    if (!amount) return '$0.00';
    return `$${parseFloat(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatTimestamp = (timestamp: string | null) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div data-testid="balance-card" className="bg-gradient-to-br from-blue-500 to-blue-600 shadow-md rounded-lg p-4 lg:p-6 text-white">
      <div className="flex justify-between items-center">
        <div className="flex-1">
          <h2 className="text-sm lg:text-base font-semibold opacity-90 mb-1">Current Balance</h2>
          <div data-testid="balance-amount" className="text-3xl lg:text-4xl font-bold">{formatCurrency(balance)}</div>
          <div className="text-blue-100 text-xs mt-1">Updated: {formatTimestamp(lastUpdated)}</div>
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="ml-4 px-3 py-2 bg-white text-blue-600 rounded-md text-sm font-medium hover:bg-blue-50 disabled:opacity-50 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Refresh balance"
        >
          <svg
            className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>
      </div>

      {loading && (
        <div className="mt-3">
          <div className="h-1 w-full bg-blue-400 rounded-full overflow-hidden">
            <div className="h-full bg-white animate-pulse w-1/3"></div>
          </div>
        </div>
      )}
    </div>
  );
};
