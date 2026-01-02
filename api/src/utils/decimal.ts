import * as DecimalModule from 'decimal.js';
import type { Decimal as DecimalType } from 'decimal.js';
import { CONSTANTS } from '../config/constants.js';

const Decimal = DecimalModule.default || DecimalModule;

// Configure Decimal.js globally
try {
  const DecimalConstructor = Decimal as unknown as {
    set: (config: { precision: number; rounding: number }) => void;
  };
  DecimalConstructor.set({
    precision: CONSTANTS.DECIMAL.PRECISION,
    rounding: CONSTANTS.DECIMAL.ROUNDING,
  });
} catch {
  // Ignore configuration errors during type checking
}

export { Decimal };

export function toDecimal(value: string | number): DecimalType {
  const DecimalConstructor = Decimal as unknown as new (value: string | number) => DecimalType;
  return new DecimalConstructor(value);
}

export function formatDecimal(value: DecimalType | string | number, decimals: number = 2): string {
  const DecimalConstructor = Decimal as unknown as new (value: DecimalType | string | number) => DecimalType;
  return new DecimalConstructor(value).toFixed(decimals);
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
