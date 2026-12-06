import { supabase } from '@/lib/supabase/client';
import type {
  Banner,
  Discount,
  InstagramGalleryItem,
  InventoryTransaction,
  Product,
} from '@/types/domain';

export async function fetchDashboardMetrics() {
  const [productsRes, ordersRes, enquiriesRes] = await Promise.all([
    supabase.from('products').select('id, status, variants:product_variants(stock_quantity)'),
    supabase.from('orders').select('id, order_status, payment_status, total, created_at'),
    supabase.from('wholesale_enquiries').select('id, status'),
  ]);

  const products = (productsRes.data ?? []) as Array<{
    id: string;
    status: string;
    variants: Array<{ stock_quantity: number }>;
  }>;
  const orders = (ordersRes.data ?? []) as Array<{
    id: string;
    order_status: string;
    payment_status: string;
    total: number;
    created_at: string;
  }>;
  const enquiries = (enquiriesRes.data ?? []) as Array<{ id: string; status: string }>;

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.status === 'published').length;
  const soldOutProducts = products.filter(
    (p) => p.variants.reduce((s, v) => s + v.stock_quantity, 0) === 0
  ).length;
  const lowStockProducts = products.filter((p) => {
    const qty = p.variants.reduce((s, v) => s + v.stock_quantity, 0);
    return qty > 0 && qty <= 2;
  }).length;

  const pendingOrders = orders.filter((o) => o.order_status === 'pending_confirmation').length;
  const confirmedOrders = orders.filter((o) =>
    ['confirmed', 'awaiting_payment', 'paid', 'processing', 'shipped'].includes(o.order_status)
  ).length;
  const completedOrders = orders.filter((o) => o.order_status === 'delivered').length;

  // Revenue strictly from actual paid orders, never pending WhatsApp requests
  const confirmedRevenuePaise = orders
    .filter((o) => o.payment_status === 'paid' && o.order_status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  return {
    totalProducts,
    activeProducts,
    soldOutProducts,
    lowStockProducts,
    pendingOrders,
    confirmedOrders,
    completedOrders,
    wholesaleEnquiries: enquiries.length,
    confirmedRevenuePaise,
  };
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*), images:product_images(*), variants:product_variants(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function fetchInventoryTransactionsAdmin(): Promise<InventoryTransaction[]> {
  const { data, error } = await supabase
    .from('inventory_transactions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data ?? []) as InventoryTransaction[];
}

export async function adjustVariantStockAdmin(variantId: string, newQuantity: number, reason: string) {
  const { data, error } = await supabase.rpc('adjust_variant_stock', {
    p_variant_id: variantId,
    p_new_quantity: newQuantity,
    p_reason: reason,
  });
  if (error) throw error;
  return data;
}

export async function fetchActiveBanners(): Promise<Banner[]> {
  const { data, error } = await supabase
    .from('banners')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  if (error) return [];
  return (data ?? []) as Banner[];
}

export async function fetchActiveInstagramGallery(): Promise<InstagramGalleryItem[]> {
  const { data, error } = await supabase
    .from('instagram_gallery')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  if (error) return [];
  return (data ?? []) as InstagramGalleryItem[];
}

export async function upsertStoreSetting(key: string, value: unknown, isPublic = true) {
  const { error } = await supabase.from('store_settings').upsert(
    { setting_key: key, setting_value: value, is_public: isPublic },
    { onConflict: 'setting_key' }
  );
  if (error) throw error;
}

export async function fetchDiscountsAdmin(): Promise<Discount[]> {
  const { data, error } = await supabase.from('discounts').select('*').order('starts_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Discount[];
}

export async function upsertDiscountAdmin(discount: Partial<Discount> & { code: string }) {
  const { data, error } = await supabase.from('discounts').upsert(discount).select().single();
  if (error) throw error;
  return data as Discount;
}
