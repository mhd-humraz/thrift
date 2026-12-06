-- 003_functions_and_triggers.sql
-- Triggers, role protection, and atomic server-side order/inventory RPCs

-- 1. Automatic updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_variants_updated_at BEFORE UPDATE ON public.product_variants FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_settings_updated_at BEFORE UPDATE ON public.store_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Prevent privilege escalation on profiles
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: cannot modify user role';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_escalation();

-- Auto-create customer profile on signup (never admin)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), 'customer')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Public RPC: Validate discount code
CREATE OR REPLACE FUNCTION public.validate_discount_code(
  p_code TEXT,
  p_subtotal INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_discount RECORD;
  v_amount INTEGER := 0;
BEGIN
  SELECT * INTO v_discount
  FROM public.discounts
  WHERE LOWER(code) = LOWER(TRIM(p_code))
    AND is_active = TRUE
    AND starts_at <= NOW()
    AND (expires_at IS NULL OR expires_at >= NOW())
    AND (usage_limit IS NULL OR usage_count < usage_limit)
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('valid', FALSE, 'error', 'Invalid or expired discount code');
  END IF;

  IF p_subtotal < v_discount.minimum_order_value THEN
    RETURN jsonb_build_object(
      'valid', FALSE,
      'error', 'Order subtotal does not meet the minimum value for this code'
    );
  END IF;

  IF v_discount.discount_type = 'percentage' THEN
    v_amount := LEAST(p_subtotal, (p_subtotal * v_discount.discount_value) / 100);
  ELSE
    v_amount := LEAST(p_subtotal, v_discount.discount_value);
  END IF;

  RETURN jsonb_build_object(
    'valid', TRUE,
    'code', v_discount.code,
    'discount_type', v_discount.discount_type,
    'discount_value', v_discount.discount_value,
    'discount_amount', v_amount
  );
END;
$$;

-- 4. Public RPC: Create WhatsApp Order Request (does NOT deduct stock permanently)
-- Never trusts client-supplied prices or stock. Validates everything server-side.
CREATE OR REPLACE FUNCTION public.create_whatsapp_order_request(
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_delivery_address TEXT,
  p_city TEXT,
  p_district TEXT,
  p_state TEXT,
  p_postal_code TEXT,
  p_customer_notes TEXT DEFAULT '',
  p_discount_code TEXT DEFAULT NULL,
  p_items JSONB DEFAULT '[]'::jsonb
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item JSONB;
  v_variant RECORD;
  v_product RECORD;
  v_unit_price INTEGER;
  v_qty INTEGER;
  v_subtotal INTEGER := 0;
  v_shipping_charge INTEGER := 0;
  v_free_shipping_threshold INTEGER := 0;
  v_discount_amount INTEGER := 0;
  v_total INTEGER := 0;
  v_order_id UUID;
  v_order_number TEXT;
  v_shipping_setting JSONB;
  v_validated_items JSONB := '[]'::jsonb;
  v_discount_res JSONB;
BEGIN
  IF jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart is empty';
  END IF;

  IF LENGTH(TRIM(p_customer_name)) < 2 OR LENGTH(TRIM(p_customer_phone)) < 10 THEN
    RAISE EXCEPTION 'Valid customer name and phone number are required';
  END IF;

  -- Validate each cart item against current published products & variant stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::INTEGER;
    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity';
    END IF;

    SELECT pv.*, p.name AS product_name, p.price AS product_price, p.status AS product_status, p.published_at
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    WHERE pv.id = (v_item->>'variant_id')::UUID
      AND pv.product_id = (v_item->>'product_id')::UUID;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product variant not found';
    END IF;

    IF v_variant.product_status != 'published' OR (v_variant.published_at IS NOT NULL AND v_variant.published_at > NOW()) THEN
      RAISE EXCEPTION 'Product "%" is no longer available', v_variant.product_name;
    END IF;

    IF v_variant.stock_quantity < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for "%" (Size: %). Available: %',
        v_variant.product_name, v_variant.size, v_variant.stock_quantity;
    END IF;

    v_unit_price := COALESCE(v_variant.price_override, v_variant.product_price);
    v_subtotal := v_subtotal + (v_unit_price * v_qty);

    v_validated_items := v_validated_items || jsonb_build_object(
      'product_id', v_variant.product_id,
      'variant_id', v_variant.id,
      'product_name', v_variant.product_name,
      'sku', v_variant.sku,
      'size', v_variant.size,
      'quantity', v_qty,
      'unit_price', v_unit_price,
      'total_price', v_unit_price * v_qty
    );
  END LOOP;

  -- Read shipping config from store_settings
  SELECT setting_value INTO v_shipping_setting
  FROM public.store_settings
  WHERE setting_key = 'shipping';

  IF FOUND THEN
    v_shipping_charge := COALESCE((v_shipping_setting->>'flat_rate_paise')::INTEGER, 0);
    v_free_shipping_threshold := COALESCE((v_shipping_setting->>'free_above_paise')::INTEGER, 0);
    IF v_free_shipping_threshold > 0 AND v_subtotal >= v_free_shipping_threshold THEN
      v_shipping_charge := 0;
    END IF;
  END IF;

  -- Apply discount if provided
  IF p_discount_code IS NOT NULL AND TRIM(p_discount_code) != '' THEN
    v_discount_res := public.validate_discount_code(p_discount_code, v_subtotal);
    IF (v_discount_res->>'valid')::BOOLEAN = TRUE THEN
      v_discount_amount := (v_discount_res->>'discount_amount')::INTEGER;
      UPDATE public.discounts SET usage_count = usage_count + 1 WHERE LOWER(code) = LOWER(TRIM(p_discount_code));
    END IF;
  END IF;

  v_total := GREATEST(0, v_subtotal + v_shipping_charge - v_discount_amount);

  -- Generate unique order reference TB-XXXXXX
  v_order_number := 'TB-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', '') FROM 1 FOR 6));

  INSERT INTO public.orders (
    order_number, customer_name, customer_phone, delivery_address,
    city, district, state, postal_code,
    subtotal, shipping_charge, discount, total,
    order_status, payment_status, customer_notes
  )
  VALUES (
    v_order_number, TRIM(p_customer_name), TRIM(p_customer_phone), TRIM(p_delivery_address),
    TRIM(p_city), TRIM(p_district), TRIM(p_state), TRIM(p_postal_code),
    v_subtotal, v_shipping_charge, v_discount_amount, v_total,
    'pending_confirmation', 'unpaid', COALESCE(TRIM(p_customer_notes), '')
  )
  RETURNING id INTO v_order_id;

  INSERT INTO public.order_items (
    order_id, product_id, variant_id,
    product_name_snapshot, sku_snapshot, size_snapshot,
    quantity, unit_price, total_price
  )
  SELECT
    v_order_id,
    (item->>'product_id')::UUID,
    (item->>'variant_id')::UUID,
    item->>'product_name',
    item->>'sku',
    item->>'size',
    (item->>'quantity')::INTEGER,
    (item->>'unit_price')::INTEGER,
    (item->>'total_price')::INTEGER
  FROM jsonb_array_elements(v_validated_items) AS item;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'shipping_charge', v_shipping_charge,
    'discount', v_discount_amount,
    'total', v_total,
    'items', v_validated_items
  );
END;
$$;

-- 5. Public RPC: Submit Wholesale Enquiry
CREATE OR REPLACE FUNCTION public.submit_wholesale_enquiry(
  p_customer_name TEXT,
  p_business_name TEXT,
  p_phone TEXT,
  p_location TEXT,
  p_category TEXT,
  p_required_quantity INTEGER,
  p_message TEXT DEFAULT ''
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  IF LENGTH(TRIM(p_customer_name)) < 2 OR LENGTH(TRIM(p_phone)) < 10 OR p_required_quantity < 1 THEN
    RAISE EXCEPTION 'Invalid wholesale enquiry details';
  END IF;

  INSERT INTO public.wholesale_enquiries (
    customer_name, business_name, phone, location, category, required_quantity, message
  )
  VALUES (
    TRIM(p_customer_name), COALESCE(TRIM(p_business_name), ''), TRIM(p_phone),
    TRIM(p_location), TRIM(p_category), p_required_quantity, COALESCE(TRIM(p_message), '')
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

-- 6. Admin RPC: Confirm Order & Atomically Deduct Stock (Idempotent)
CREATE OR REPLACE FUNCTION public.confirm_order_and_deduct_stock(p_order_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order RECORD;
  v_item RECORD;
  v_variant RECORD;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.order_status != 'pending_confirmation' THEN
    RETURN jsonb_build_object('status', 'already_processed', 'order_status', v_order.order_status);
  END IF;

  -- Prevent duplicate deduction if transaction already exists
  IF EXISTS (
    SELECT 1 FROM public.inventory_transactions
    WHERE order_id = p_order_id AND transaction_type = 'order_deduction'
  ) THEN
    RAISE EXCEPTION 'Stock already deducted for this order';
  END IF;

  FOR v_item IN SELECT * FROM public.order_items WHERE order_id = p_order_id
  LOOP
    SELECT * INTO v_variant FROM public.product_variants WHERE id = v_item.variant_id FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Variant % no longer exists', v_item.sku_snapshot;
    END IF;

    IF v_variant.stock_quantity < v_item.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for % (Size %). Available: %, Requested: %',
        v_item.product_name_snapshot, v_item.size_snapshot, v_variant.stock_quantity, v_item.quantity;
    END IF;

    UPDATE public.product_variants
    SET stock_quantity = stock_quantity - v_item.quantity
    WHERE id = v_variant.id;

    INSERT INTO public.inventory_transactions (
      product_id, variant_id, order_id, quantity_change, transaction_type, reason, created_by
    )
    VALUES (
      v_variant.product_id, v_variant.id, p_order_id, -v_item.quantity,
      'order_deduction', 'Confirmed order ' || v_order.order_number, auth.uid()
    );
  END LOOP;

  UPDATE public.orders SET order_status = 'confirmed' WHERE id = p_order_id;

  INSERT INTO public.audit_logs (admin_id, action, entity_type, entity_id, metadata)
  VALUES (auth.uid(), 'confirm_order', 'order', p_order_id::TEXT, jsonb_build_object('order_number', v_order.order_number));

  RETURN jsonb_build_object('status', 'confirmed', 'order_number', v_order.order_number);
END;
$$;

-- 7. Admin RPC: Cancel Order & Restore Stock if previously deducted
CREATE OR REPLACE FUNCTION public.cancel_order_and_restore_stock(p_order_id UUID, p_reason TEXT DEFAULT 'Cancelled by admin')
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order RECORD;
  v_tx RECORD;
  v_restored_count INTEGER := 0;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF v_order.order_status = 'cancelled' THEN
    RETURN jsonb_build_object('status', 'already_cancelled');
  END IF;

  -- Restore stock only if an order_deduction exists and hasn't already been restored
  IF NOT EXISTS (
    SELECT 1 FROM public.inventory_transactions
    WHERE order_id = p_order_id AND transaction_type = 'order_restoration'
  ) THEN
    FOR v_tx IN
      SELECT * FROM public.inventory_transactions
      WHERE order_id = p_order_id AND transaction_type = 'order_deduction'
    LOOP
      UPDATE public.product_variants
      SET stock_quantity = stock_quantity + ABS(v_tx.quantity_change)
      WHERE id = v_tx.variant_id;

      INSERT INTO public.inventory_transactions (
        product_id, variant_id, order_id, quantity_change, transaction_type, reason, created_by
      )
      VALUES (
        v_tx.product_id, v_tx.variant_id, p_order_id, ABS(v_tx.quantity_change),
        'order_restoration', COALESCE(p_reason, 'Order cancelled'), auth.uid()
      );
      v_restored_count := v_restored_count + 1;
    END LOOP;
  END IF;

  UPDATE public.orders
  SET order_status = 'cancelled',
      admin_notes = TRIM(BOTH E'\n' FROM COALESCE(admin_notes, '') || E'\n[Cancelled]: ' || COALESCE(p_reason, ''))
  WHERE id = p_order_id;

  INSERT INTO public.audit_logs (admin_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(), 'cancel_order', 'order', p_order_id::TEXT,
    jsonb_build_object('order_number', v_order.order_number, 'restored_items', v_restored_count, 'reason', p_reason)
  );

  RETURN jsonb_build_object('status', 'cancelled', 'restored_items', v_restored_count);
END;
$$;

-- 8. Admin RPC: Adjust Variant Stock with audit trail
CREATE OR REPLACE FUNCTION public.adjust_variant_stock(
  p_variant_id UUID,
  p_new_quantity INTEGER,
  p_reason TEXT DEFAULT 'Manual stock adjustment'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_variant RECORD;
  v_diff INTEGER;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin access required';
  END IF;

  IF p_new_quantity < 0 THEN
    RAISE EXCEPTION 'Stock quantity cannot be negative';
  END IF;

  SELECT * INTO v_variant FROM public.product_variants WHERE id = p_variant_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Variant not found';
  END IF;

  v_diff := p_new_quantity - v_variant.stock_quantity;
  IF v_diff = 0 THEN
    RETURN jsonb_build_object('status', 'unchanged', 'stock_quantity', p_new_quantity);
  END IF;

  UPDATE public.product_variants SET stock_quantity = p_new_quantity WHERE id = p_variant_id;

  INSERT INTO public.inventory_transactions (
    product_id, variant_id, quantity_change, transaction_type, reason, created_by
  )
  VALUES (
    v_variant.product_id, v_variant.id, v_diff, 'manual_adjustment', p_reason, auth.uid()
  );

  RETURN jsonb_build_object('status', 'updated', 'stock_quantity', p_new_quantity, 'change', v_diff);
END;
$$;
