import React, { useState } from 'react';
import { apiService } from '../services/api';

interface CreditLimitManagementProps {
  userId: string;
  currentCreditLimit: number;
  currentBalance: number;
  onSuccess: () => void;
}

export const CreditLimitManagement: React.FC<CreditLimitManagementProps> = ({
  userId,
  currentCreditLimit,
  currentBalance,
  onSuccess,
}) => {
  const [creditLimit, setCreditLimit] = useState(currentCreditLimit.toString());
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSetCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const limitValue = parseFloat(creditLimit);

    if (isNaN(limitValue) || limitValue < 0) {
      setError('Credit limit must be a positive number');
      return;
    }

    if (!reason.trim()) {
      setError('Please provide a reason');
      return;
    }

    // Validation: Cannot set limit below current negative balance
    if (currentBalance < 0 && limitValue < Math.abs(currentBalance)) {
      setError(
        `Cannot set credit limit below current negative balance. Current balance: $${currentBalance.toFixed(2)}, Minimum required: $${Math.abs(currentBalance).toFixed(2)}`
      );
      return;
    }

    setLoading(true);

    try {
      await apiService.setCreditLimit(userId, limitValue, reason);
      setSuccess(true);
      setReason('');
      onSuccess();
      setTimeout(() => {
        setSuccess(false);
        setIsExpanded(false);
      }, 2000);
    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      setError(err.response?.data?.message || 'Failed to set credit limit');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCredit = async () => {
    if (!window.confirm('Are you sure you want to remove this credit limit?')) {
      return;
    }

    const removeReason = prompt('Please provide a reason for removing credit:');
    if (!removeReason) return;

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await apiService.removeCreditLimit(userId, removeReason, false);
      setSuccess(true);
      setCreditLimit('0');
      onSuccess();
      setTimeout(() => {
        setSuccess(false);
        setIsExpanded(false);
      }, 2000);
    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      if (err.response?.status === 400 && currentBalance < 0) {
        const forceRemove = window.confirm(
          `${err.response.data.message}\n\nDo you want to force remove the credit limit anyway?`
        );

        if (forceRemove) {
          try {
            await apiService.removeCreditLimit(userId, removeReason, true);
            setSuccess(true);
            setCreditLimit('0');
            onSuccess();
            setTimeout(() => {
              setSuccess(false);
              setIsExpanded(false);
            }, 2000);
          } catch (forceErr: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
            setError(forceErr.response?.data?.message || 'Failed to remove credit limit');
          }
        }
      } else {
        setError(err.response?.data?.message || 'Failed to remove credit limit');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      {/* Header - Always Visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-4 lg:px-6 lg:py-5 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <svg
              className="w-5 h-5 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
              />
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-lg font-semibold text-gray-900">Credit Limit Management</h2>
            <p className="text-sm text-gray-600">
              Current:{' '}
              <span className="font-semibold text-purple-600">
                $
                {currentCreditLimit.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </p>
          </div>
        </div>
        <svg
          className={`w-6 h-6 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Expandable Form */}
      {isExpanded && (
        <div className="px-4 pb-4 lg:px-6 lg:pb-6 border-t border-gray-100">
          <form onSubmit={handleSetCredit} className="space-y-4 mt-4">
            {/* Current Credit Limit Display */}
            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg p-4 border-2 border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Current Credit Limit</p>
                  <p className="text-3xl font-bold text-purple-700">
                    $
                    {currentCreditLimit.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>
                <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-7 h-7 text-purple-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                    />
                  </svg>
                </div>
              </div>
              {currentBalance < 0 && (
                <div className="mt-3 pt-3 border-t border-purple-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Current Balance:</span>
                    <span className="font-semibold text-red-600">
                      $
                      {currentBalance.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-1">
                    <span className="text-gray-600">Credit Used:</span>
                    <span className="font-semibold text-orange-600">
                      $
                      {Math.abs(currentBalance).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                      <span className="text-gray-500 text-xs ml-1">
                        (
                        {currentCreditLimit > 0
                          ? ((Math.abs(currentBalance) / currentCreditLimit) * 100).toFixed(1)
                          : '0'}
                        %)
                      </span>
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="credit-limit"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                New Credit Limit *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  id="credit-limit"
                  type="number"
                  step="0.01"
                  min="0"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-lg"
                  placeholder="0.00"
                  required
                />
              </div>
              <p className="mt-2 text-xs text-gray-500">
                Set to 0 to remove credit limit
                {currentBalance < 0 && (
                  <span className="block text-orange-600 font-semibold mt-1">
                    Minimum required: ${Math.abs(currentBalance).toFixed(2)} (current negative
                    balance)
                  </span>
                )}
              </p>
            </div>

            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Change *
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                placeholder="e.g., Premium customer approval, Credit limit increase request"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                Credit limit updated successfully!
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="submit"
                disabled={loading || !userId}
                className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors min-h-[44px]"
              >
                {loading ? 'Processing...' : 'Update Credit Limit'}
              </button>

              {currentCreditLimit > 0 && (
                <button
                  type="button"
                  onClick={handleRemoveCredit}
                  disabled={loading || !userId}
                  className="px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors min-h-[44px]"
                >
                  Remove Credit
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
