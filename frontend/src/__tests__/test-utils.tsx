/**
 * Test Utilities for User Credit Frontend
 *
 * Re-exports centralized test utilities from:
 * - @zyp/frontend-test-utils: Common render, mock, and async utilities
 * - @zyp/credit-test-utils: Credit domain-specific mock utilities
 *
 * This file provides backward compatibility while consolidating test utilities
 * into centralized, reusable packages.
 *
 * Usage:
 * ```tsx
 * import { renderWithProviders, createMockWalletResponse } from './test-utils'
 *
 * test('my test', () => {
 *   renderWithProviders(<MyComponent />)
 *   // assertions...
 * })
 * ```
 */

// TODO: Re-enable when @zyp/frontend-test-utils is created
/* export {
  renderWithProviders,
  renderWithRouter,
  renderWithoutProviders,
  mockLocalStorage,
  mockConsole,
  mockLocation,
  mockMatchMedia,
  mockStorage,
  waitForCondition,
  delay,
  delayedCall,
  withTimeout,
  retry,
  simulateAsync,
  simulateAsyncError,
  deferred,
  flushPromises,
  runAndWait,
} from '@zyp/frontend-test-utils'; */

// TODO: Re-enable when @zyp/frontend-test-utils and @zyp/credit-test-utils are created
/* export {
  createMockWalletResponse,
  createMockTransactionResponse,
  createMockWalletWithHistory,
  createMockTransactions,
  createMockBalanceResponse,
  createMockCreditResponse,
  createMockDebitResponse,
  createMockTransferResponse,
  simulateWalletFetch,
  simulateTransactionFetch,
  makeWallet,
  makeWallets,
  makeTransaction,
  makeTransactions,
  makeCreditTransaction,
  makeDebitTransaction,
  makePurchaseTransaction,
  makeRefundTransaction,
  makeAdjustmentTransaction,
  makeWalletWithHistory,
} from '@zyp/credit-test-utils'; */

// Re-export everything from @testing-library/react
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
