import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { CreditLimitInfo } from '../types';

interface CreditLimitCardProps {
  userId: string;
}

export const CreditLimitCard: React.FC<CreditLimitCardProps> = ({ userId }) => {
  const [creditInfo, setCreditInfo] = useState<CreditLimitInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCreditInfo = async () => {
    if (!userId) return;

    setLoading(true);
    setError(null);

    try {
      const info = await apiService.getCreditLimit(userId);
      setCreditInfo(info);
    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      // 401/404 errors mean no credit limit is set or user doesn't exist
      // Don't show as error, just treat as no credit limit
      if (err.response?.status === 401 || err.response?.status === 404) {
        setCreditInfo(null);
        setError(null);
      } else {
        setError(err.response?.data?.message || 'Failed to load credit info');
        setCreditInfo(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCreditInfo();
  }, [userId]);

  if (!userId) return null;

  if (loading) {
    return (
      <div className="bg-white shadow-md rounded-lg p-6 mb-6">
        <div className="text-center text-gray-500">Loading credit information...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white shadow-md rounded-lg p-6 mb-6">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  if (!creditInfo || creditInfo.credit_limit === 0) {
    return (
      <div className="bg-white shadow-md rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Credit Limit</h2>
        <p className="text-gray-600">No credit limit set for this user</p>
      </div>
    );
  }

  const utilizationColor =
    creditInfo.credit_utilization_percent > 90
      ? 'text-red-600'
      : creditInfo.credit_utilization_percent > 75
        ? 'text-orange-600'
        : creditInfo.credit_utilization_percent > 50
          ? 'text-yellow-600'
          : 'text-green-600';

  return (
    <div className="bg-white shadow-md rounded-lg p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Credit Information</h2>

      {creditInfo.is_over_limit && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          Over limit by ${creditInfo.overlimit_amount?.toFixed(2)}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="border-b pb-2">
          <div className="text-sm text-gray-600">Credit Limit</div>
          <div className="text-lg font-semibold">${creditInfo.credit_limit.toFixed(2)}</div>
        </div>

        <div className="border-b pb-2">
          <div className="text-sm text-gray-600">Current Balance</div>
          <div
            className={`text-lg font-semibold ${creditInfo.current_balance < 0 ? 'text-red-600' : 'text-green-600'}`}
          >
            ${creditInfo.current_balance.toFixed(2)}
          </div>
        </div>

        <div className="border-b pb-2">
          <div className="text-sm text-gray-600">Credit Used</div>
          <div className="text-lg font-semibold text-orange-600">
            ${creditInfo.credit_used.toFixed(2)}
          </div>
        </div>

        <div className="border-b pb-2">
          <div className="text-sm text-gray-600">Available Credit</div>
          <div className="text-lg font-semibold text-blue-600">
            ${creditInfo.available_credit.toFixed(2)}
          </div>
        </div>

        <div className="border-b pb-2">
          <div className="text-sm text-gray-600">Total Available Funds</div>
          <div className="text-lg font-semibold text-green-600">
            ${creditInfo.total_available_funds.toFixed(2)}
          </div>
        </div>

        <div className="border-b pb-2">
          <div className="text-sm text-gray-600">Credit Utilization</div>
          <div className={`text-lg font-semibold ${utilizationColor}`}>
            {creditInfo.credit_utilization_percent.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="flex justify-between text-sm mb-1">
          <span>Credit Usage</span>
          <span className={utilizationColor}>
            {creditInfo.credit_utilization_percent.toFixed(1)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full ${
              creditInfo.credit_utilization_percent > 90
                ? 'bg-red-600'
                : creditInfo.credit_utilization_percent > 75
                  ? 'bg-orange-500'
                  : creditInfo.credit_utilization_percent > 50
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
            }`}
            style={{ width: `${Math.min(creditInfo.credit_utilization_percent, 100)}%` }}
          />
        </div>
      </div>

      <div className="mt-4 text-sm text-gray-600">
        <div>
          Minimum allowed balance:{' '}
          <span className="font-semibold">${creditInfo.effective_minimum_balance.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};
