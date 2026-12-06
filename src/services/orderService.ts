import { supabase } from '@/lib/supabase/client';
import type { CartItem, Order, OrderStatus, PaymentStatus } from '@/types/domain';

export interface CreateOrderResponse {
  order_id: string;
  order_number: string;
  subtotal: number;
  shipping_charge: number;
  discount: number;
  total: number;
  items: Array<{
    product_id: string;
    variant_id: string;
    product_name: string;
    sku: string;
    size: string;
    quantity: number;
    unit_price: number;
    total_price: number;
  }>;
}

export async function validateDiscountCode(code: string, subtotalPaise: number) {
  const { data, error } = await supabase.rpc('validate_discount_code', {
    p_code: code,
    p_subtotal: subtotalPaise,
  });
  if (error) throw error;
  return data as { valid: boolean; error?: string; code?: string; discount_amount?: number };
}

export async function createWhatsAppOrderRequest(params: {
  customerName: string;
  phone: string;
  deliveryAddress: string;
  city: string;
  district: string;
  state: string;
  postalCode: string;
  customerNotes?: string;
  discountCode?: string;
  items: CartItem[];
}): Promise<CreateOrderResponse> {
  const { data, error } = await supabase.rpc('create_whatsapp_order_request', {
    p_customer_name: params.customerName,
    p_customer_phone: params.phone,
    p_delivery_address: params.deliveryAddress,
    p_city: params.city,
    p_district: params.district,
    p_state: params.state,
    p_postal_code: params.postalCode,
    p_customer_notes: params.customerNotes ?? '',
    p_discount_code: params.discountCode || null,
    p_items: params.items.map((i) => ({
      product_id: i.productId,
      variant_id: i.variantId,
      quantity: i.quantity,
    })),
  });
  if (error) throw error;
  return data as CreateOrderResponse;
}

export async function fetchOrdersAdmin(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Order[];
}

export async function fetchOrderByIdAdmin(orderId: string): Promise<Order | null> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', orderId)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as Order;
}

export async function confirmOrderAdmin(orderId: string) {
  const { data, error } = await supabase.rpc('confirm_order_and_deduct_stock', {
    p_order_id: orderId,
  });
  if (error) throw error;
  return data;
}

export async function cancelOrderAdmin(orderId: string, reason: string) {
  const { data, error } = await supabase.rpc('cancel_order_and_restore_stock', {
    p_order_id: orderId,
    p_reason: reason,
  });
  if (error) throw error;
  return data;
}

export async function updateOrderDetailsAdmin(
  orderId: string,
  updates: {
    order_status?: OrderStatus;
    payment_status?: PaymentStatus;
    tracking_number?: string;
    admin_notes?: string;
  }
) {
  const { data, error } = await supabase
    .from('orders')
    .update(updates)
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  return data as Order;
}
