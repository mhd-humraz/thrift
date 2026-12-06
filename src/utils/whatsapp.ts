import { formatINR } from './currency';

export interface WhatsAppOrderItem {
  productName: string;
  sku: string;
  size: string;
  quantity: number;
  unitPrice: number; // paise
}

export interface WhatsAppOrderPayload {
  orderNumber: string;
  items: WhatsAppOrderItem[];
  subtotal: number; // paise
  shippingCharge: number; // paise
  discount?: number; // paise
  customerName: string;
  phone: string;
  deliveryAddress: string;
  notes?: string;
}

export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const lines: string[] = [
    'Hello Thrift Brands!',
    'I would like to place an order.',
    `Order Reference: ${payload.orderNumber}`,
    'Products:',
  ];

  payload.items.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.productName}`);
    lines.push(`   SKU: ${item.sku}`);
    lines.push(`   Size: ${item.size}`);
    lines.push(`   Quantity: ${item.quantity}`);
    lines.push(`   Price: ${formatINR(item.unitPrice)}`);
  });

  lines.push(`Subtotal: ${formatINR(payload.subtotal)}`);
  if (payload.discount && payload.discount > 0) {
    lines.push(`Discount: -${formatINR(payload.discount)}`);
  }
  lines.push(
    `Shipping: ${payload.shippingCharge > 0 ? formatINR(payload.shippingCharge) : 'To be confirmed'}`
  );
  lines.push(`Customer Name: ${payload.customerName}`);
  lines.push(`Phone: ${payload.phone}`);
  lines.push(`Delivery Address: ${payload.deliveryAddress}`);
  if (payload.notes?.trim()) {
    lines.push(`Notes: ${payload.notes.trim()}`);
  }
  lines.push('Please confirm availability and payment details.');
  lines.push('Thank you!');

  return lines.join('\n');
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleaned = phoneNumber.replace(/[^\d]/g, '');
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function buildWholesaleEnquiryMessage(params: {
  customerName: string;
  businessName?: string;
  phone: string;
  location: string;
  category: string;
  requiredQuantity: number;
  message?: string;
}): string {
  const lines = [
    'Hello Thrift Brands Wholesale!',
    'I would like to make a bulk enquiry:',
    `Name: ${params.customerName}`,
    params.businessName ? `Business: ${params.businessName}` : null,
    `Phone: ${params.phone}`,
    `Location: ${params.location}`,
    `Interested Category: ${params.category}`,
    `Required Quantity: ${params.requiredQuantity} pieces`,
    params.message ? `Details: ${params.message}` : null,
    'Please share bundle pricing and availability.',
  ].filter(Boolean);

  return lines.join('\n');
}
