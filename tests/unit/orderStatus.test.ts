import { describe, expect, it } from 'vitest';
import { canTransitionOrderStatus } from '@/constants/orderStatus';

describe('orderStatus transitions', () => {
  it('allows valid forward transitions', () => {
    expect(canTransitionOrderStatus('pending_confirmation', 'confirmed')).toBe(true);
    expect(canTransitionOrderStatus('confirmed', 'paid')).toBe(true);
    expect(canTransitionOrderStatus('shipped', 'delivered')).toBe(true);
  });

  it('prevents invalid transitions from terminal states', () => {
    expect(canTransitionOrderStatus('delivered', 'cancelled')).toBe(false);
    expect(canTransitionOrderStatus('cancelled', 'confirmed')).toBe(false);
  });
});
