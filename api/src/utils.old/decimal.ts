import Decimal from 'decimal.js';
import { CONSTANTS } from '../config/constants.js';

// Configure Decimal.js globally
Decimal.set({
  precision: CONSTANTS.DECIMAL.PRECISION,
  rounding: CONSTANTS.DECIMAL.ROUNDING as Decimal.Rounding,
});

export { Decimal };

export function toDecimal(value: string | number): Decimal {
  return new Decimal(value);
}

export function formatDecimal(value: Decimal | string | number, decimals: number = 2): string {
  return new Decimal(value).toFixed(decimals);
}

export function parseDecimal(value: string): number {
  return parseFloat(value);
}

export function isValidAmount(amount: number): boolean {
  if (amount <= 0) return false;

  // Check that amount has at most 2 decimal places
  const decimalPlaces = (amount.toString().split('.')[1] || '').length;
  if (decimalPlaces > 2) return false;

  // Check that amount doesn't exceed maximum
  if (amount > 999999999999.99) return false;

  return true;
}
