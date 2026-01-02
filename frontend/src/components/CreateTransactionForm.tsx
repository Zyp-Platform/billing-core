/**
 * Create Transaction Form Component
 * Example of form validation using react-hook-form + Zod schemas
 */

import { useValidatedForm } from '../hooks/useValidation.js';
import { CreateTransactionSchema } from '@zyp/zod-schemas';
import { Button } from '@zyp/ui-core';

interface CreateTransactionFormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSubmit: (data: any) => void;
  isLoading?: boolean;
  defaultUserId?: string;
}

export function CreateTransactionForm({
  onSubmit,
  isLoading,
  defaultUserId,
}: CreateTransactionFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useValidatedForm(CreateTransactionSchema, {
    defaultValues: {
      transactionType: 'CREDIT',
      userId: defaultUserId || '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-4">
      <div>
        <label htmlFor="userId" className="block text-sm font-medium mb-1">
          User ID *
        </label>
        <input
          id="userId"
          {...register('userId')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
          placeholder="Enter user ID"
        />
        {errors.userId && <p className="text-red-600 text-sm mt-1">{String(errors.userId.message)}</p>}
      </div>

      <div>
        <label htmlFor="transactionType" className="block text-sm font-medium mb-1">
          Transaction Type *
        </label>
        <select
          id="transactionType"
          {...register('transactionType')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
        >
          <option value="CREDIT">Credit</option>
          <option value="DEBIT">Debit</option>
          <option value="ADJUSTMENT">Adjustment</option>
          <option value="REFUND">Refund</option>
          <option value="PURCHASE">Purchase</option>
        </select>
        {errors.transactionType && (
          <p className="text-red-600 text-sm mt-1">{String(errors.transactionType.message)}</p>
        )}
      </div>

      <div>
        <label htmlFor="amount" className="block text-sm font-medium mb-1">
          Amount *
        </label>
        <input
          id="amount"
          {...register('amount')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
          placeholder="0.00"
          step="0.01"
        />
        {errors.amount && <p className="text-red-600 text-sm mt-1">{String(errors.amount.message)}</p>}
      </div>

      <div>
        <label htmlFor="idempotencyKey" className="block text-sm font-medium mb-1">
          Idempotency Key *
        </label>
        <input
          id="idempotencyKey"
          {...register('idempotencyKey')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
          placeholder="Unique transaction identifier"
        />
        {errors.idempotencyKey && (
          <p className="text-red-600 text-sm mt-1">{String(errors.idempotencyKey.message)}</p>
        )}
      </div>

      <div>
        <label htmlFor="referenceId" className="block text-sm font-medium mb-1">
          Reference ID (Optional)
        </label>
        <input
          id="referenceId"
          {...register('referenceId')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
          placeholder="External reference"
        />
        {errors.referenceId && (
          <p className="text-red-600 text-sm mt-1">{String(errors.referenceId.message)}</p>
        )}
      </div>

      <div>
        <label htmlFor="note" className="block text-sm font-medium mb-1">
          Note (Optional)
        </label>
        <textarea
          id="note"
          {...register('note')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
          placeholder="Transaction notes"
          rows={3}
        />
        {errors.note && <p className="text-red-600 text-sm mt-1">{String(errors.note.message)}</p>}
      </div>

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Creating...' : 'Create Transaction'}
      </Button>
    </form>
  );
}
