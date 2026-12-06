-- seed.sql
-- Development-only sample data for Thrift Brands.
-- All demo rows are marked with is_demo = TRUE so they can be safely removed via remove_demo_data.sql.

-- 1. Store Settings (configurable by admin, no hardcoded real business contacts)
INSERT INTO public.store_settings (setting_key, setting_value, is_public) VALUES
  ('brand', '{"name":"Thrift Brands","tagline":"NOT NEW. STILL ICONIC.","instagram_url":"https://www.instagram.com/thriftbrand.s_/","logo_path":""}'::jsonb, TRUE),
  ('contact', '{"whatsapp_number":"919000000000","email":"hello@thriftbrands.example","address":"Configure your store address in Admin Settings"}'::jsonb, TRUE),
  ('announcement', '{"enabled":true,"text":"FRESH VINTAGE DROP LIVE — WHOLESALE BUNDLES AVAILABLE — DM OR ORDER VIA WHATSAPP","cta_text":"SHOP NOW","cta_url":"/new-drops"}'::jsonb, TRUE),
  ('hero', '{"heading":"NOT NEW.\nSTILL ICONIC.","subtext":"Discover curated streetwear, vintage finds and affordable fashion.","primary_cta":"SHOP THE DROP","secondary_cta":"EXPLORE WHOLESALE","image_url":"https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1600&q=80"}'::jsonb, TRUE),
  ('shipping', '{"flat_rate_paise":7900,"free_above_paise":149900,"coverage":"Pan-India shipping available (configure exact rates in Admin Settings)"}'::jsonb, TRUE),
  ('budget_ranges', '[{"label":"Under ₹299","max_paise":29900},{"label":"Under ₹499","max_paise":49900},{"label":"Under ₹999","max_paise":99900},{"label":"Premium Finds","min_paise":100000}]'::jsonb, TRUE),
  ('policies', '{"return_policy":"Thrift items are pre-loved and inspected before dispatch. Please review measurements and condition notes before ordering. Configure your store return terms in Admin Settings.","privacy_policy":"We collect only the delivery details you submit for WhatsApp order confirmation. Configure your full privacy policy in Admin Settings.","terms":"Orders placed on this storefront are order requests confirmed manually via WhatsApp. Configure your store terms in Admin Settings."}'::jsonb, TRUE),
  ('store_status', '{"is_open":true,"maintenance_mode":false,"maintenance_message":"We are restocking the drop. Back shortly."}'::jsonb, TRUE)
ON CONFLICT (setting_key) DO NOTHING;

-- 2. 10 Categories
INSERT INTO public.categories (name, slug, description, image_path, display_order, is_active, is_demo) VALUES
  ('Oversized T-Shirts', 'oversized-t-shirts', 'Heavyweight boxy and oversized tees.', 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80', 1, TRUE, TRUE),
  ('Graphic T-Shirts', 'graphic-t-shirts', 'Vintage band, skate, and Y2K graphic tees.', 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=800&q=80', 2, TRUE, TRUE),
  ('Shirts', 'shirts', 'Flannels, workshirts, and vintage button-downs.', 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80', 3, TRUE, TRUE),
  ('Hoodies', 'hoodies', 'Pullover and zip-up streetwear hoodies.', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80', 4, TRUE, TRUE),
  ('Sweatshirts', 'sweatshirts', 'Retro crewnecks and washed fleece.', 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=800&q=80', 5, TRUE, TRUE),
  ('Jackets', 'jackets', 'Varsity, racing, windbreakers, and work jackets.', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80', 6, TRUE, TRUE),
  ('Denim', 'denim', 'Baggy jeans, carpenter denim, and vintage washes.', 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80', 7, TRUE, TRUE),
  ('Cargo Pants', 'cargo-pants', 'Utility cargos and parachute trousers.', 'https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=800&q=80', 8, TRUE, TRUE),
  ('Jerseys', 'jerseys', 'Retro football, basketball, and motorsport jerseys.', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80', 9, TRUE, TRUE),
  ('Wholesale Bundles', 'wholesale-bundles', 'Curated bulk bales and reseller packs.', 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80', 10, TRUE, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 3. 5 Collections
INSERT INTO public.collections (name, slug, description, banner_path, is_active, is_featured, is_demo) VALUES
  ('Vintage Collection', 'vintage-collection', 'Hand-picked 90s and Y2K archive staples. (Demo Collection)', 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1200&q=80', TRUE, TRUE, TRUE),
  ('Streetwear Essentials', 'streetwear-essentials', 'Everyday boxy tees, hoodies, and cargos. (Demo Collection)', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80', TRUE, TRUE, TRUE),
  ('Racing Jackets', 'racing-jackets', 'Motorsport-inspired outerwear and track layers. (Demo Collection)', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80', TRUE, TRUE, TRUE),
  ('Denim Drop', 'denim-drop', 'Wide-leg, carpenter, and distressed vintage denim. (Demo Collection)', 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80', TRUE, TRUE, TRUE),
  ('Budget Finds', 'budget-finds', 'Curated thrift steals under ₹499. (Demo Collection)', 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=1200&q=80', TRUE, TRUE, TRUE)
ON CONFLICT (slug) DO NOTHING;

-- 4. 30 Demo Products (25 Retail + 5 Wholesale Bundles) + Variants + Images
DO $$
DECLARE
  v_cat_oversized UUID;
  v_cat_graphic UUID;
  v_cat_shirts UUID;
  v_cat_hoodies UUID;
  v_cat_sweatshirts UUID;
  v_cat_jackets UUID;
  v_cat_denim UUID;
  v_cat_cargo UUID;
  v_cat_jerseys UUID;
  v_cat_wholesale UUID;
  v_col_vintage UUID;
  v_col_street UUID;
  v_col_racing UUID;
  v_col_denim UUID;
  v_col_budget UUID;
  v_pid UUID;
  i INTEGER;
  v_names TEXT[] := ARRAY[
    '[DEMO] Washed Charcoal Boxy Tee', '[DEMO] 90s Skate Graphic Tee', '[DEMO] Distressed Heavyweight Tee',
    '[DEMO] Retro Sun-Faded Tee', '[DEMO] Y2K Cyber Print Tee', '[DEMO] Checked Grunge Flannel',
    '[DEMO] Workwear Twill Overshirt', '[DEMO] Vintage Bowling Shirt', '[DEMO] Heavy Fleece Pullover Hoodie',
    '[DEMO] Zip-Up Archival Hoodie', '[DEMO] Varsity Crest Sweatshirt', '[DEMO] Washed Navy Crewneck',
    '[DEMO] Trackside Racing Jacket', '[DEMO] Cropped Canvas Work Jacket', '[DEMO] Nylon Windbreaker Shell',
    '[DEMO] Baggy Carpenter Jeans', '[DEMO] Wide-Leg Acid Wash Denim', '[DEMO] Vintage 501 Straight Denim',
    '[DEMO] Multi-Pocket Ripstop Cargo', '[DEMO] Olive Parachute Cargo Pants', '[DEMO] Black Utility Cargo',
    '[DEMO] 98 Retro Football Jersey', '[DEMO] Mesh Basketball Practice Jersey', '[DEMO] Pit-Crew Motorsport Jersey',
    '[DEMO] Essential Boxy Drop Tee',
    '[DEMO] Wholesale: 20pc Graphic Tees Bale', '[DEMO] Wholesale: 15pc Vintage Sweatshirts',
    '[DEMO] Wholesale: 10pc Denim Jeans Lot', '[DEMO] Wholesale: 10pc Streetwear Jackets',
    '[DEMO] Wholesale: 25pc Starter Thrift Pack'
  ];
  v_brands TEXT[] := ARRAY[
    'Archive Label','Vintage USA','Street Co','Retro Fit','Y2K Vault','Workwear Dept',
    'Heavy Loom','Club Vintage','Urban Fleece','Zip Lab','Campus Knit','Fleece House',
    'Apex Moto','Canvas Co','Track Shell','Utility Denim','Wash Lab','Classic Indigo',
    'Cargo Unit','Field Gear','Tactical Lab','Pitch 98','Court Side','Grid Moto',
    'Core Street','Thrift Brands Bulk','Thrift Brands Bulk','Thrift Brands Bulk','Thrift Brands Bulk','Thrift Brands Bulk'
  ];
  v_prices INTEGER[] := ARRAY[
    39900, 34900, 29900, 27900, 44900, 54900, 64900, 49900, 89900, 99900,
    74900, 69900, 149900, 129900, 89900, 119900, 109900, 94900, 89900, 84900,
    79900, 64900, 59900, 74900, 24900,
    399900, 549900, 499900, 799900, 449900
  ];
  v_orig_prices INTEGER[] := ARRAY[
    79900, 69900, 59900, 49900, 89900, 99900, 119900, 89900, 169900, 189900,
    139900, 129900, 279900, 239900, 159900, 219900, 199900, 179900, 169900, 159900,
    149900, 119900, 109900, 139900, 49900,
    NULL, NULL, NULL, NULL, NULL
  ];
  v_conds TEXT[] := ARRAY[
    'like_new','excellent','good','excellent','like_new','excellent','good','excellent','like_new','excellent',
    'good','excellent','like_new','excellent','good','excellent','like_new','good','excellent','like_new',
    'good','excellent','like_new','excellent','good',
    'excellent','good','excellent','excellent','good'
  ];
  v_sizes TEXT[] := ARRAY[
    'L','M','XL','M','L','L','XL','M','L','XL',
    'M','L','L','XL','M','32','34','32','M','L',
    '32','L','XL','L','M',
    'Mixed (S-XL)','Mixed (M-XL)','Mixed (30-36)','Mixed (M-XL)','Mixed (S-XL)'
  ];
  v_imgs TEXT[] := ARRAY[
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=900&q=80'
  ];
  v_cat_id UUID;
BEGIN
  SELECT id INTO v_cat_oversized FROM public.categories WHERE slug = 'oversized-t-shirts';
  SELECT id INTO v_cat_graphic FROM public.categories WHERE slug = 'graphic-t-shirts';
  SELECT id INTO v_cat_shirts FROM public.categories WHERE slug = 'shirts';
  SELECT id INTO v_cat_hoodies FROM public.categories WHERE slug = 'hoodies';
  SELECT id INTO v_cat_sweatshirts FROM public.categories WHERE slug = 'sweatshirts';
  SELECT id INTO v_cat_jackets FROM public.categories WHERE slug = 'jackets';
  SELECT id INTO v_cat_denim FROM public.categories WHERE slug = 'denim';
  SELECT id INTO v_cat_cargo FROM public.categories WHERE slug = 'cargo-pants';
  SELECT id INTO v_cat_jerseys FROM public.categories WHERE slug = 'jerseys';
  SELECT id INTO v_cat_wholesale FROM public.categories WHERE slug = 'wholesale-bundles';

  SELECT id INTO v_col_vintage FROM public.collections WHERE slug = 'vintage-collection';
  SELECT id INTO v_col_street FROM public.collections WHERE slug = 'streetwear-essentials';
  SELECT id INTO v_col_racing FROM public.collections WHERE slug = 'racing-jackets';
  SELECT id INTO v_col_denim FROM public.collections WHERE slug = 'denim-drop';
  SELECT id INTO v_col_budget FROM public.collections WHERE slug = 'budget-finds';

  FOR i IN 1..30 LOOP
    v_cat_id := CASE
      WHEN i IN (1, 3, 25) THEN v_cat_oversized
      WHEN i IN (2, 4, 5) THEN v_cat_graphic
      WHEN i IN (6, 7, 8) THEN v_cat_shirts
      WHEN i IN (9, 10) THEN v_cat_hoodies
      WHEN i IN (11, 12) THEN v_cat_sweatshirts
      WHEN i IN (13, 14, 15) THEN v_cat_jackets
      WHEN i IN (16, 17, 18) THEN v_cat_denim
      WHEN i IN (19, 20, 21) THEN v_cat_cargo
      WHEN i IN (22, 23, 24) THEN v_cat_jerseys
      ELSE v_cat_wholesale
    END;

    INSERT INTO public.products (
      name, slug, sku, description, brand, category_id,
      price, original_price, wholesale_price, condition, material, measurements, defects_info,
      tags, status, is_featured, is_new_arrival, is_wholesale, minimum_order_quantity, is_demo, published_at
    )
    VALUES (
      v_names[i],
      'demo-product-' || i,
      'TB-DEMO-' || LPAD(i::TEXT, 3, '0'),
      'Demonstration sample product for Thrift Brands. Replace or remove via remove_demo_data.sql before production launch.',
      v_brands[i],
      v_cat_id,
      v_prices[i],
      v_orig_prices[i],
      CASE WHEN i > 25 THEN v_prices[i] ELSE ROUND(v_prices[i] * 0.7)::INTEGER END,
      v_conds[i],
      '100% Cotton / Mixed Vintage Blend',
      CASE WHEN i <= 25 THEN 'Chest: 23" | Length: 29"' ELSE 'Mixed reseller assortment' END,
      CASE WHEN v_conds[i] = 'good' THEN 'Light natural vintage fade; no major flaws.' ELSE 'Clean pre-loved condition.' END,
      ARRAY['demo', 'thrift', 'streetwear'],
      'published',
      i <= 8,
      i <= 12,
      i > 25,
      CASE WHEN i = 26 THEN 20 WHEN i = 27 THEN 15 WHEN i IN (28, 29) THEN 10 WHEN i = 30 THEN 25 ELSE 1 END,
      TRUE,
      NOW() - (i || ' hours')::INTERVAL
    )
    ON CONFLICT (sku) DO NOTHING
    RETURNING id INTO v_pid;

    IF v_pid IS NOT NULL THEN
      INSERT INTO public.product_images (product_id, storage_path, alt_text, display_order, is_primary)
      VALUES (v_pid, v_imgs[i], v_names[i], 0, TRUE);

      INSERT INTO public.product_variants (product_id, sku, size, colour, stock_quantity)
      VALUES (
        v_pid,
        'TB-DEMO-' || LPAD(i::TEXT, 3, '0') || '-V1',
        v_sizes[i],
        CASE WHEN i % 3 = 0 THEN 'Washed Black' WHEN i % 3 = 1 THEN 'Off-White' ELSE 'Vintage Olive' END,
        CASE WHEN i = 4 THEN 0 WHEN i <= 25 THEN 1 + (i % 3) ELSE 5 END
      );

      IF i IN (1, 2, 6, 9, 22) AND v_col_vintage IS NOT NULL THEN
        INSERT INTO public.collection_products (collection_id, product_id) VALUES (v_col_vintage, v_pid) ON CONFLICT DO NOTHING;
      END IF;
      IF i IN (1, 9, 10, 19, 25) AND v_col_street IS NOT NULL THEN
        INSERT INTO public.collection_products (collection_id, product_id) VALUES (v_col_street, v_pid) ON CONFLICT DO NOTHING;
      END IF;
      IF i IN (13, 14, 15, 24) AND v_col_racing IS NOT NULL THEN
        INSERT INTO public.collection_products (collection_id, product_id) VALUES (v_col_racing, v_pid) ON CONFLICT DO NOTHING;
      END IF;
      IF i IN (16, 17, 18) AND v_col_denim IS NOT NULL THEN
        INSERT INTO public.collection_products (collection_id, product_id) VALUES (v_col_denim, v_pid) ON CONFLICT DO NOTHING;
      END IF;
      IF v_prices[i] <= 49900 AND v_col_budget IS NOT NULL THEN
        INSERT INTO public.collection_products (collection_id, product_id) VALUES (v_col_budget, v_pid) ON CONFLICT DO NOTHING;
      END IF;
    END IF;
  END LOOP;
END $$;

-- 5. Sample Promotional Banners
INSERT INTO public.banners (title, subtitle, image_path, cta_text, cta_url, display_order, is_active, is_demo) VALUES
  ('SECOND HAND. FIRST CLASS.', 'Curated 1-of-1 vintage pieces dropped weekly.', 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1400&q=80', 'SHOP NEW DROPS', '/new-drops', 1, TRUE, TRUE),
  ('BUY BULK. BUILD YOUR BUSINESS.', 'Wholesale bales for thrift resellers & college pop-ups.', 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1400&q=80', 'EXPLORE WHOLESALE', '/wholesale', 2, TRUE, TRUE);

-- 6. Sample Instagram Gallery
INSERT INTO public.instagram_gallery (image_path, post_url, display_order, is_active, is_demo) VALUES
  ('https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80', 'https://www.instagram.com/thriftbrand.s_/', 1, TRUE, TRUE),
  ('https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=600&q=80', 'https://www.instagram.com/thriftbrand.s_/', 2, TRUE, TRUE),
  ('https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80', 'https://www.instagram.com/thriftbrand.s_/', 3, TRUE, TRUE),
  ('https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80', 'https://www.instagram.com/thriftbrand.s_/', 4, TRUE, TRUE);
