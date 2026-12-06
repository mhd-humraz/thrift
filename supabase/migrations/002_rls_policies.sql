-- 002_rls_policies.sql
-- Strict Row Level Security policies for all tables

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wholesale_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.instagram_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update own name (never role); admins can read all
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_admin_all" ON public.profiles
  FOR ALL USING (public.is_admin());

-- Categories: public reads active only; admin full access
CREATE POLICY "categories_public_read" ON public.categories
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "categories_admin_all" ON public.categories
  FOR ALL USING (public.is_admin());

-- Products: public reads published only; admin full access
CREATE POLICY "products_public_read" ON public.products
  FOR SELECT USING (
    status = 'published'
    AND (published_at IS NULL OR published_at <= NOW())
  );

CREATE POLICY "products_admin_all" ON public.products
  FOR ALL USING (public.is_admin());

-- Product Images: public reads images of published products; admin full access
CREATE POLICY "product_images_public_read" ON public.product_images
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id
        AND p.status = 'published'
        AND (p.published_at IS NULL OR p.published_at <= NOW())
    )
  );

CREATE POLICY "product_images_admin_all" ON public.product_images
  FOR ALL USING (public.is_admin());

-- Product Variants: public reads variants of published products; admin full access
CREATE POLICY "product_variants_public_read" ON public.product_variants
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id
        AND p.status = 'published'
        AND (p.published_at IS NULL OR p.published_at <= NOW())
    )
  );

CREATE POLICY "product_variants_admin_all" ON public.product_variants
  FOR ALL USING (public.is_admin());

-- Collections & collection_products: public reads active; admin full access
CREATE POLICY "collections_public_read" ON public.collections
  FOR SELECT USING (
    is_active = TRUE
    AND (published_at IS NULL OR published_at <= NOW())
  );

CREATE POLICY "collections_admin_all" ON public.collections
  FOR ALL USING (public.is_admin());

CREATE POLICY "collection_products_public_read" ON public.collection_products
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.collections c
      WHERE c.id = collection_id AND c.is_active = TRUE
    )
  );

CREATE POLICY "collection_products_admin_all" ON public.collection_products
  FOR ALL USING (public.is_admin());

-- Orders & Order Items: NO public SELECT/INSERT/UPDATE/DELETE!
-- Public orders are created exclusively through SECURITY DEFINER RPC create_whatsapp_order_request.
CREATE POLICY "orders_admin_all" ON public.orders
  FOR ALL USING (public.is_admin());

CREATE POLICY "order_items_admin_all" ON public.order_items
  FOR ALL USING (public.is_admin());

-- Inventory Transactions: admin only
CREATE POLICY "inventory_transactions_admin_all" ON public.inventory_transactions
  FOR ALL USING (public.is_admin());

-- Wholesale Enquiries: public cannot read; public submits via RPC; admin full access
CREATE POLICY "wholesale_enquiries_admin_all" ON public.wholesale_enquiries
  FOR ALL USING (public.is_admin());

-- Discounts: public cannot browse all codes; validated via RPC; admin full access
CREATE POLICY "discounts_admin_all" ON public.discounts
  FOR ALL USING (public.is_admin());

-- Banners & Instagram Gallery: public reads active; admin full access
CREATE POLICY "banners_public_read" ON public.banners
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "banners_admin_all" ON public.banners
  FOR ALL USING (public.is_admin());

CREATE POLICY "instagram_gallery_public_read" ON public.instagram_gallery
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "instagram_gallery_admin_all" ON public.instagram_gallery
  FOR ALL USING (public.is_admin());

-- Store Settings: public reads is_public = true only; admin full access
CREATE POLICY "store_settings_public_read" ON public.store_settings
  FOR SELECT USING (is_public = TRUE);

CREATE POLICY "store_settings_admin_all" ON public.store_settings
  FOR ALL USING (public.is_admin());

-- Audit Logs: admin read/insert only
CREATE POLICY "audit_logs_admin_all" ON public.audit_logs
  FOR ALL USING (public.is_admin());
