import { describe, expect, it } from 'vitest';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '@/utils/whatsapp';

describe('whatsapp utilities', () => {
  it('builds formatted WhatsApp order message', () => {
    const msg = buildWhatsAppOrderMessage({
      orderNumber: 'TB-123456',
      items: [
        {
          productName: 'Vintage Oversized T-Shirt',
          sku: 'TB001',
          size: 'L',
          quantity: 1,
          unitPrice: 39900,
        },
      ],
      subtotal: 39900,
      shippingCharge: 0,
      customerName: 'Aarav',
      phone: '9876543210',
      deliveryAddress: 'MG Road, Kochi',
    });

    expect(msg).toContain('Order Reference: TB-123456');
    expect(msg).toContain('Vintage Oversized T-Shirt');
    expect(msg).toContain('Price: ₹399');
    expect(msg).toContain('Shipping: To be confirmed');
  });

  it('URL encodes WhatsApp links properly', () => {
    const url = buildWhatsAppUrl('+91 98765-43210', 'Hello Thrift Brands!');
    expect(url).toBe('https://wa.me/919876543210?text=Hello%20Thrift%20Brands!');
  });
});
