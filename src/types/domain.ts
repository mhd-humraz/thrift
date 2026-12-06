export type ProductCondition = 'like_new' | 'excellent' | 'good' | 'fair';
export type ProductStatus = 'draft' | 'published' | 'archived';
export type OrderStatus =
  | 'pending_confirmation'
  | 'confirmed'
  | 'awaiting_payment'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';
export type EnquiryStatus = 'new' | 'contacted' | 'quoted' | 'closed';

export interface Profile {
  id: string;
  full_name: string;
  role: 'customer' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_path: string;
  display_order: number;
  is_active: boolean;
  is_demo?: boolean;
  created_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  storage_path: string;
  alt_text: string;
  display_order: number;
  is_primary: boolean;
  created_at?: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  size: string;
  colour: string;
  stock_quantity: number;
  price_override: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  brand: string;
  category_id: string | null;
  category?: Category | null;
  price: number; // integer paise
  original_price: number | null;
  wholesale_price: number | null;
  condition: ProductCondition;
  material: string;
  measurements: string;
  defects_info: string;
  tags: string[];
  status: ProductStatus;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_wholesale: boolean;
  minimum_order_quantity: number;
  is_demo?: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  images?: ProductImage[];
  variants?: ProductVariant[];
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  banner_path: string;
  is_active: boolean;
  is_featured: boolean;
  is_demo?: boolean;
  published_at: string | null;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name_snapshot: string;
  sku_snapshot: string;
  size_snapshot: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  city: string;
  district: string;
  state: string;
  postal_code: string;
  subtotal: number;
  shipping_charge: number;
  discount: number;
  total: number;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  tracking_number: string;
  customer_notes: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface InventoryTransaction {
  id: string;
  product_id: string;
  variant_id: string;
  order_id: string | null;
  quantity_change: number;
  transaction_type: 'initial_stock' | 'manual_adjustment' | 'order_deduction' | 'order_restoration';
  reason: string;
  created_by: string | null;
  created_at: string;
}

export interface WholesaleEnquiry {
  id: string;
  customer_name: string;
  business_name: string;
  phone: string;
  location: string;
  category: string;
  required_quantity: number;
  message: string;
  status: EnquiryStatus;
  created_at: string;
}

export interface Discount {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  minimum_order_value: number;
  starts_at: string;
  expires_at: string | null;
  usage_limit: number | null;
  usage_count: number;
  is_active: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  image_path: string;
  cta_text: string;
  cta_url: string;
  display_order: number;
  is_active: boolean;
}

export interface InstagramGalleryItem {
  id: string;
  image_path: string;
  post_url: string;
  display_order: number;
  is_active: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  sku: string;
  size: string;
  colour: string;
  price: number; // paise
  image: string;
  quantity: number;
  maxStock: number;
}

export interface StoreSettingsMap {
  brand?: {
    name: string;
    tagline: string;
    instagram_url: string;
    logo_path: string;
  };
  contact?: {
    whatsapp_number: string;
    email: string;
    address: string;
  };
  announcement?: {
    enabled: boolean;
    text: string;
    cta_text: string;
    cta_url: string;
  };
  hero?: {
    heading: string;
    subtext: string;
    primary_cta: string;
    secondary_cta: string;
    image_url: string;
  };
  shipping?: {
    flat_rate_paise: number;
    free_above_paise: number;
    coverage: string;
  };
  budget_ranges?: Array<{
    label: string;
    max_paise?: number;
    min_paise?: number;
  }>;
  policies?: {
    return_policy: string;
    privacy_policy: string;
    terms: string;
  };
  store_status?: {
    is_open: boolean;
    maintenance_mode: boolean;
    maintenance_message: string;
  };
}
