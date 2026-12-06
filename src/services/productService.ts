import { supabase } from '@/lib/supabase/client';
import type { Product, ProductCondition } from '@/types/domain';

export interface ProductQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  categorySlug?: string;
  categoryId?: string;
  collectionSlug?: string;
  size?: string;
  brand?: string;
  colour?: string;
  condition?: ProductCondition;
  minPricePaise?: number;
  maxPricePaise?: number;
  inStockOnly?: boolean;
  isWholesale?: boolean;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  sortBy?: 'latest' | 'price_asc' | 'price_desc' | 'featured' | 'name_asc';
}

export interface ProductQueryResult {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

const PRODUCT_SELECT = `
  *,
  category:categories(*),
  images:product_images(*),
  variants:product_variants(*)
`;

export async function fetchProducts(params: ProductQueryParams = {}): Promise<ProductQueryResult> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('products')
    .select(PRODUCT_SELECT, { count: 'exact' })
    .eq('status', 'published');

  if (params.categoryId) {
    query = query.eq('category_id', params.categoryId);
  } else if (params.categorySlug) {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', params.categorySlug)
      .single();
    if (!cat) return { items: [], total: 0, page, pageSize };
    query = query.eq('category_id', cat.id);
  }

  if (params.collectionSlug) {
    const { data: col } = await supabase
      .from('collections')
      .select('id')
      .eq('slug', params.collectionSlug)
      .single();
    if (!col) return { items: [], total: 0, page, pageSize };
    const { data: cp } = await supabase
      .from('collection_products')
      .select('product_id')
      .eq('collection_id', col.id);
    const ids = (cp ?? []).map((r) => r.product_id);
    if (!ids.length) return { items: [], total: 0, page, pageSize };
    query = query.in('id', ids);
  }

  if (params.search?.trim()) {
    const q = params.search.trim();
    query = query.or(`name.ilike.%${q}%,brand.ilike.%${q}%,description.ilike.%${q}%,sku.ilike.%${q}%`);
  }

  if (params.brand?.trim()) {
    query = query.ilike('brand', `%${params.brand.trim()}%`);
  }
  if (params.condition) {
    query = query.eq('condition', params.condition);
  }
  if (typeof params.minPricePaise === 'number') {
    query = query.gte('price', params.minPricePaise);
  }
  if (typeof params.maxPricePaise === 'number') {
    query = query.lte('price', params.maxPricePaise);
  }
  if (typeof params.isWholesale === 'boolean') {
    query = query.eq('is_wholesale', params.isWholesale);
  }
  if (params.isFeatured) {
    query = query.eq('is_featured', true);
  }
  if (params.isNewArrival) {
    query = query.eq('is_new_arrival', true);
  }

  switch (params.sortBy) {
    case 'price_asc':
      query = query.order('price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false });
      break;
    case 'name_asc':
      query = query.order('name', { ascending: true });
      break;
    case 'featured':
      query = query.order('is_featured', { ascending: false }).order('published_at', { ascending: false });
      break;
    default:
      query = query.order('published_at', { ascending: false, nullsFirst: false });
  }

  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) throw error;

  let items = (data ?? []) as Product[];

  // Client-side variant filtering for size/colour/inStockOnly when variant predicates are active
  if (params.size) {
    const targetSize = params.size.toLowerCase();
    items = items.filter((p) =>
      p.variants?.some((v) => v.size.toLowerCase() === targetSize && (!params.inStockOnly || v.stock_quantity > 0))
    );
  }
  if (params.colour) {
    const targetColour = params.colour.toLowerCase();
    items = items.filter((p) =>
      p.variants?.some((v) => v.colour.toLowerCase().includes(targetColour))
    );
  }
  if (params.inStockOnly) {
    items = items.filter((p) => (p.variants ?? []).some((v) => v.stock_quantity > 0));
  }

  return {
    items,
    total: count ?? items.length,
    page,
    pageSize,
  };
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as Product;
}

export async function fetchProductsByIds(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .in('id', ids)
    .eq('status', 'published');
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function fetchRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  let query = supabase
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('status', 'published')
    .neq('id', product.id)
    .limit(limit);

  if (product.category_id) {
    query = query.eq('category_id', product.category_id);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function fetchSearchSuggestions(term: string): Promise<Array<{ id: string; name: string; slug: string; price: number }>> {
  const q = term.trim();
  if (q.length < 2) return [];
  const { data, error } = await supabase
    .from('products')
    .select('id, name, slug, price')
    .eq('status', 'published')
    .or(`name.ilike.%${q}%,brand.ilike.%${q}%,sku.ilike.%${q}%`)
    .limit(6);
  if (error) return [];
  return data ?? [];
}

export function getProductTotalStock(product: Product): number {
  return (product.variants ?? []).reduce((sum, v) => sum + v.stock_quantity, 0);
}

export function getPrimaryImage(product: Product): string {
  const imgs = product.images ?? [];
  const primary = imgs.find((i) => i.is_primary) ?? imgs[0];
  return (
    primary?.storage_path ||
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80'
  );
}
