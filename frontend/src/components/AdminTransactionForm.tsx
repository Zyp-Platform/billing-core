import React, { useState } from 'react';
import { apiService } from '../services/api';
import { TransactionType } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface AdminTransactionFormProps {
  userId: string;
  onSuccess: () => void;
}

export const AdminTransactionForm: React.FC<AdminTransactionFormProps> = ({
  userId,
  onSuccess,
}) => {
  const [transactionType, setTransactionType] = useState<TransactionType>('ADJUSTMENT');
  const [amount, setAmount] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!amount || parseFloat(amount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    setLoading(true);

    try {
      const request = {
        amount,
        idempotency_key: `admin_${transactionType.toLowerCase()}_${userId}_${uuidv4()}`,
        reference_id: referenceId || undefined,
        note: note || undefined,
      };

      switch (transactionType) {
        case 'ADJUSTMENT':
          await apiService.adminAdjust(userId, request);
          break;
        case 'BONUS':
          await apiService.adminBonus(userId, request);
          break;
        case 'PENALTY':
          await apiService.adminPenalty(userId, request);
          break;
        case 'REFUND':
          await apiService.adminRefund(userId, request);
          break;
        case 'ADMIN_CORRECTION':
          await apiService.adminCorrect(userId, request);
          break;
      }

      setSuccess(true);
      setAmount('');
      setReferenceId('');
      setNote('');
      onSuccess();

      setTimeout(() => {
        setSuccess(false);
        setIsExpanded(false);
      }, 2000);
    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      setError(err.response?.data?.message || `Failed to create ${transactionType}`);
    } finally {
      setLoading(false);
    }
  };

  const getTransactionDescription = (type: TransactionType) => {
    const descriptions: Record<TransactionType, string> = {
      ADJUSTMENT: 'Direct balance change (can be + or -)',
      BONUS: 'Credit bonus to user',
      PENALTY: 'Deduct penalty from user',
      REFUND: 'Refund previous purchase',
      ADMIN_CORRECTION: 'Correct balance error',
    };
    return descriptions[type];
  };

  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      {/* Header - Always Visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-4 lg:px-6 lg:py-5 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <svg
              className="w-5 h-5 text-indigo-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-lg font-semibold text-gray-900">Admin Transaction</h2>
            <p className="text-sm text-gray-600">
              Create adjustments, bonuses, penalties, and more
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
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <label htmlFor="admin-type" className="block text-sm font-medium text-gray-700 mb-2">
                Transaction Type *
              </label>
              <select
                id="admin-type"
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value as TransactionType)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="ADJUSTMENT">Adjustment</option>
                <option value="BONUS">Bonus</option>
                <option value="PENALTY">Penalty</option>
                <option value="REFUND">Refund</option>
                <option value="ADMIN_CORRECTION">Admin Correction</option>
              </select>
              <p className="mt-1 text-xs text-gray-500">
                {getTransactionDescription(transactionType)}
              </p>
            </div>

            <div>
              <label
                htmlFor="admin-amount"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Amount *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  id="admin-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-lg"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-reference"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Reference ID (optional)
              </label>
              <input
                id="admin-reference"
                type="text"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="ref_12345"
              />
            </div>

            <div>
              <label htmlFor="admin-note" className="block text-sm font-medium text-gray-700 mb-2">
                Note (optional)
              </label>
              <textarea
                id="admin-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Transaction description"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                {transactionType} completed successfully!
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !userId}
              className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors min-h-[44px]"
            >
              {loading ? 'Processing...' : `Create ${transactionType}`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
