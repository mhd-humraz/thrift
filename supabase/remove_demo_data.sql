-- remove_demo_data.sql
-- Run this script in Supabase SQL Editor before production launch to safely delete all demonstration data
-- while preserving real products, categories, collections, orders, and store settings.

BEGIN;

DELETE FROM public.products WHERE is_demo = TRUE;
DELETE FROM public.categories WHERE is_demo = TRUE;
DELETE FROM public.collections WHERE is_demo = TRUE;
DELETE FROM public.banners WHERE is_demo = TRUE;
DELETE FROM public.instagram_gallery WHERE is_demo = TRUE;

COMMIT;
