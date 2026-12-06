-- 004_storage_buckets.sql
-- Configure Supabase Storage buckets with strict file type & size policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('product-images', 'product-images', TRUE, 5242880, ARRAY['image/webp', 'image/jpeg', 'image/png']),
  ('brand-assets', 'brand-assets', TRUE, 5242880, ARRAY['image/webp', 'image/jpeg', 'image/png', 'image/svg+xml'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access to product-images and brand-assets
CREATE POLICY "storage_public_read_product_images"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('product-images', 'brand-assets'));

-- Admin-only upload, update, and delete
CREATE POLICY "storage_admin_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id IN ('product-images', 'brand-assets') AND public.is_admin());

CREATE POLICY "storage_admin_update"
  ON storage.objects FOR UPDATE
  USING (bucket_id IN ('product-images', 'brand-assets') AND public.is_admin());

CREATE POLICY "storage_admin_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id IN ('product-images', 'brand-assets') AND public.is_admin());
