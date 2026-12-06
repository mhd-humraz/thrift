import { describe, expect, it } from 'vitest';
import { checkoutSchema } from '@/schemas/checkoutSchema';
import { wholesaleEnquirySchema } from '@/schemas/wholesaleSchema';

describe('validation schemas', () => {
  it('rejects checkout without consentAccepted', () => {
    const res = checkoutSchema.safeParse({
      customerName: 'Riya',
      phone: '9876543210',
      deliveryAddress: '12 Street',
      city: 'Kochi',
      district: 'Ernakulam',
      state: 'Kerala',
      postalCode: '682001',
      consentAccepted: false,
    });
    expect(res.success).toBe(false);
  });

  it('rejects wholesale enquiry below minimum 5 pieces', () => {
    const res = wholesaleEnquirySchema.safeParse({
      customerName: 'Riya',
      phone: '9876543210',
      location: 'Kochi',
      category: 'Tees',
      requiredQuantity: 2,
    });
    expect(res.success).toBe(false);
  });
});
