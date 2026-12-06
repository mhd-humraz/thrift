import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '@/features/cart/cartStore';

describe('cartStore', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
  });

  it('enforces maxStock when adding and updating quantities', () => {
    const { addItem, updateQuantity } = useCartStore.getState();

    addItem({
      productId: 'p1',
      variantId: 'v1',
      slug: 'tee',
      name: 'Vintage Tee',
      sku: 'TB-1',
      size: 'L',
      colour: 'Black',
      price: 39900,
      image: '',
      quantity: 3,
      maxStock: 2,
    });

    expect(useCartStore.getState().items[0].quantity).toBe(2);

    updateQuantity('v1', 5);
    expect(useCartStore.getState().items[0].quantity).toBe(2);

    updateQuantity('v1', 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});
