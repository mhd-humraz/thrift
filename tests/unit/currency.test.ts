import { describe, expect, it } from 'vitest';
import {
  calculateDiscountPercent,
  formatINR,
  paiseToRupees,
  rupeesToPaise,
} from '@/utils/currency';

describe('currency utilities', () => {
  it('formats paise into INR', () => {
    expect(formatINR(39900)).toBe('₹399');
    expect(formatINR(149900)).toBe('₹1,499');
  });

  it('converts rupees <-> paise cleanly', () => {
    expect(rupeesToPaise(399)).toBe(39900);
    expect(paiseToRupees(39900)).toBe(399);
  });

  it('calculates discount percentage', () => {
    expect(calculateDiscountPercent(40000, 80000)).toBe(50);
    expect(calculateDiscountPercent(50000, null)).toBe(0);
    expect(calculateDiscountPercent(50000, 40000)).toBe(0);
  });
});
