import React, { useState } from 'react';
import { apiService } from '../services/api';
import { v4 as uuidv4 } from 'uuid';

interface UserTransactionFormProps {
  userId: string;
  currentBalance: string | null;
  creditLimit?: number;
  onSuccess: () => void;
}

export const UserTransactionForm: React.FC<UserTransactionFormProps> = ({
  userId,
  currentBalance,
  creditLimit = 0,
  onSuccess,
}) => {
  const [amount, setAmount] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!amount || parseFloat(amount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    // Check against total available funds (balance + credit limit)
    if (currentBalance) {
      const balance = parseFloat(currentBalance);
      const totalAvailable = balance + creditLimit;
      const amountValue = parseFloat(amount);

      if (amountValue > totalAvailable) {
        if (creditLimit > 0) {
          setError(
            `Insufficient funds. Available: $${totalAvailable.toFixed(2)} (Balance: $${balance.toFixed(2)} + Credit: $${creditLimit.toFixed(2)})`
          );
        } else {
          setError(`Insufficient balance. Available: $${balance.toFixed(2)}`);
        }
        return;
      }
    }

    setLoading(true);

    try {
      await apiService.createPurchase({
        amount,
        idempotency_key: `purchase_${userId}_${uuidv4()}`,
        reference_id: referenceId || undefined,
        note: note || undefined,
      });

      setSuccess(true);
      setAmount('');
      setReferenceId('');
      setNote('');
      onSuccess();

      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      setError(err.response?.data?.message || 'Failed to create purchase');
    } finally {
      setLoading(false);
    }
  };

  const balance = currentBalance ? parseFloat(currentBalance) : 0;
  const totalAvailable = balance + creditLimit;

  return (
    <div className="bg-white shadow-md rounded-lg p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">User Transaction (Purchase)</h2>

      {creditLimit > 0 && currentBalance && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
          <div className="text-sm text-blue-800">
            <strong>Available Funds:</strong> ${totalAvailable.toFixed(2)}
            <span className="text-blue-600">
              {' '}
              (Balance: ${balance.toFixed(2)} + Credit: ${creditLimit.toFixed(2)})
            </span>
          </div>
          <div className="text-xs text-blue-600 mt-1">
            You can spend into negative balance down to -${creditLimit.toFixed(2)}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="user-amount" className="block text-sm font-medium text-gray-700 mb-1">
            Amount *
          </label>
          <input
            id="user-amount"
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="0.00"
            required
          />
        </div>

        <div>
          <label htmlFor="user-reference" className="block text-sm font-medium text-gray-700 mb-1">
            Reference ID (optional)
          </label>
          <input
            id="user-reference"
            type="text"
            value={referenceId}
            onChange={(e) => setReferenceId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="order_12345"
          />
        </div>

        <div>
          <label htmlFor="user-note" className="block text-sm font-medium text-gray-700 mb-1">
            Note (optional)
          </label>
          <textarea
            id="user-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Purchase description"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            Purchase completed successfully!
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !userId}
          className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Processing...' : 'Create Purchase'}
        </button>
      </form>
    </div>
  );
};
