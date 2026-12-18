-- ============================================================================
-- FreshMarket / Riper Migration: 20261205000000_unified_service_config_and_order_quote.sql
-- Description:
--   1. Add public.get_service_config(p_now) as the single read endpoint for
--      all live rules (min_order_usd, service_fee_percent, khr_rate, zones,
--      cutoff_time, reopen_time, delivery_window, payment_methods + schedule).
--   2. Add public.calculate_order_quote(p_items, p_delivery_lat, p_delivery_lng)
--      as the single server calculation engine for items (USD/KHR), buyer fee,
--      delivery quote, grand total, and minimum order check.
--   3. Update public.create_order() to delegate financial/quote calculation
--      to calculate_order_quote() and enforce min_order_usd on the server.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_service_config(
  p_now TIMESTAMPTZ DEFAULT now()
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_rules JSONB := '{}'::jsonb;
  v_khr_rate NUMERIC(10, 2) := 4000.00;
  v_min_order_usd NUMERIC(10, 2) := 10.00;
  v_service_fee_percent NUMERIC(5, 2) := 10.00;
  v_zone_1 NUMERIC(10, 2) := 1.00;
  v_zone_2 NUMERIC(10, 2) := 2.00;
  v_zone_3 NUMERIC(10, 2) := 3.50;
  v_cutoff_time TEXT := '23:00';
  v_reopen_time TEXT := '05:00';
  v_delivery_window TEXT := '9:00–12:00';
  v_payment_methods TEXT := 'Наличные / QR';
  v_schedule JSONB;
BEGIN
  BEGIN
    SELECT value INTO v_rules
    FROM public.service_settings
    WHERE key = 'service_rules';
  EXCEPTION WHEN OTHERS THEN
    v_rules := '{}'::jsonb;
  END;
  IF v_rules IS NULL THEN
    v_rules := '{}'::jsonb;
  END IF;

  BEGIN
    SELECT COALESCE((value->>'rate')::numeric, 4000.00) INTO v_khr_rate
    FROM public.service_settings
    WHERE key = 'khr_rate';
    IF v_khr_rate IS NULL OR v_khr_rate <= 0 THEN
      v_khr_rate := 4000.00;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    v_khr_rate := 4000.00;
  END;

  BEGIN
    IF v_rules ? 'min_order_usd' AND NULLIF(btrim(v_rules->>'min_order_usd'), '') IS NOT NULL THEN
      v_min_order_usd := (v_rules->>'min_order_usd')::numeric(10, 2);
      IF v_min_order_usd < 0 THEN v_min_order_usd := 0.00; END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    v_min_order_usd := 10.00;
  END;

  BEGIN
    IF v_rules ? 'service_fee_percent' AND NULLIF(btrim(v_rules->>'service_fee_percent'), '') IS NOT NULL THEN
      v_service_fee_percent := (v_rules->>'service_fee_percent')::numeric(5, 2);
      IF v_service_fee_percent < 0 THEN v_service_fee_percent := 10.00; END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    v_service_fee_percent := 10.00;
  END;

  BEGIN
    IF (v_rules->'zones') IS NOT NULL THEN
      v_zone_1 := COALESCE((v_rules->'zones'->>'zone_1')::numeric(10, 2), 1.00);
      v_zone_2 := COALESCE((v_rules->'zones'->>'zone_2')::numeric(10, 2), 2.00);
      v_zone_3 := COALESCE((v_rules->'zones'->>'zone_3')::numeric(10, 2), 3.50);
      IF v_zone_1 < 0 THEN v_zone_1 := 1.00; END IF;
      IF v_zone_2 < 0 THEN v_zone_2 := 2.00; END IF;
      IF v_zone_3 < 0 THEN v_zone_3 := 3.50; END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    v_zone_1 := 1.00;
    v_zone_2 := 2.00;
    v_zone_3 := 3.50;
  END;

  v_schedule := public.get_delivery_schedule(p_now);
  v_cutoff_time := COALESCE(NULLIF(btrim(v_schedule->>'cutoff_time'), ''), '23:00');
  v_reopen_time := COALESCE(NULLIF(btrim(v_schedule->>'reopen_time'), ''), '05:00');

  IF jsonb_typeof(v_rules->'delivery_window') = 'object' THEN
    IF NULLIF(btrim(v_rules->'delivery_window'->>'start'), '') IS NOT NULL
       AND NULLIF(btrim(v_rules->'delivery_window'->>'end'), '') IS NOT NULL THEN
      v_delivery_window := btrim(v_rules->'delivery_window'->>'start') || '–' || btrim(v_rules->'delivery_window'->>'end');
    END IF;
  ELSIF jsonb_typeof(v_rules->'delivery_window') = 'string'
        AND NULLIF(btrim(v_rules->>'delivery_window'), '') IS NOT NULL THEN
    v_delivery_window := btrim(v_rules->>'delivery_window');
  END IF;
  IF NULLIF(btrim(v_rules->>'payment_methods'), '') IS NOT NULL THEN
    v_payment_methods := btrim(v_rules->>'payment_methods');
  END IF;

  RETURN jsonb_build_object(
    'min_order_usd', v_min_order_usd,
    'service_fee_percent', v_service_fee_percent,
    'khr_rate', v_khr_rate,
    'cutoff_time', v_cutoff_time,
    'reopen_time', v_reopen_time,
    'delivery_window', v_delivery_window,
    'payment_methods', v_payment_methods,
    'zones', jsonb_build_object(
      'zone_1', v_zone_1,
      'zone_2', v_zone_2,
      'zone_3', v_zone_3
    ),
    'schedule', v_schedule
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_service_config(TIMESTAMPTZ) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_service_config(TIMESTAMPTZ) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.calculate_order_quote(
  p_items JSONB DEFAULT '[]'::jsonb,
  p_delivery_lat NUMERIC DEFAULT NULL,
  p_delivery_lng NUMERIC DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_cfg JSONB;
  v_quote JSONB;
  v_khr_rate NUMERIC(10, 2);
  v_service_fee_percent NUMERIC(5, 2);
  v_min_order_usd NUMERIC(10, 2);
  v_delivery_zone TEXT;
  v_delivery_fee NUMERIC(10, 2);
  v_delivery_status TEXT;
  v_is_blocked BOOLEAN;
  v_distance_km NUMERIC;
  v_item JSONB;
  v_product public.products%ROWTYPE;
  v_product_found BOOLEAN;
  v_raw_product_id TEXT;
  v_product_id UUID;
  v_product_title TEXT;
  v_product_name_ru TEXT;
  v_product_name_en TEXT;
  v_product_name_kh TEXT;
  v_product_category TEXT;
  v_product_form TEXT;
  v_product_img_url TEXT;
  v_product_unit TEXT;
  v_raw_qty TEXT;
  v_num_str TEXT;
  v_quantity NUMERIC(10, 3);
  v_unit TEXT;
  v_item_comment TEXT;
  v_item_usd NUMERIC(10, 2);
  v_base_unit_norm TEXT;
  v_base_amount NUMERIC(10, 4);
  v_req_in_base NUMERIC(10, 4);
  v_multiplier NUMERIC(10, 4);
  v_base_family TEXT;
  v_req_family TEXT;
  v_items_total_usd NUMERIC(10, 2) := 0.00;
  v_service_fee_usd NUMERIC(10, 2) := 0.00;
  v_grand_total_usd NUMERIC(10, 2) := 0.00;
  v_items_total_khr NUMERIC(12, 0) := 0;
  v_service_fee_khr NUMERIC(12, 0) := 0;
  v_grand_total_khr NUMERIC(12, 0) := 0;
  v_remaining_usd NUMERIC(10, 2) := 0.00;
  v_is_below_min BOOLEAN := false;
  v_unavailable_product TEXT := NULL;
  v_normalized_items JSONB := '[]'::jsonb;
BEGIN
  IF p_items IS NOT NULL AND jsonb_typeof(p_items) <> 'array' THEN
    RAISE EXCEPTION 'Order items must be a JSON array';
  END IF;

  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 50 THEN
    RAISE EXCEPTION 'Order items limit exceeded: maximum 50 items allowed per order';
  END IF;

  v_cfg := public.get_service_config(now());
  v_khr_rate := COALESCE((v_cfg->>'khr_rate')::numeric(10, 2), 4000.00);
  v_service_fee_percent := COALESCE((v_cfg->>'service_fee_percent')::numeric(5, 2), 10.00);
  v_min_order_usd := COALESCE((v_cfg->>'min_order_usd')::numeric(10, 2), 10.00);

  v_quote := public.calculate_delivery_quote(p_delivery_lat, p_delivery_lng);
  v_delivery_zone := v_quote->>'delivery_zone';
  v_delivery_fee := COALESCE((v_quote->>'delivery_fee')::numeric(10, 2), 0.00);
  v_delivery_status := COALESCE(v_quote->>'status', 'clarify');
  v_is_blocked := COALESCE((v_quote->>'is_blocked')::boolean, false);
  v_distance_km := NULLIF(v_quote->>'distance_km', '')::numeric;

  IF p_items IS NOT NULL THEN
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
      v_product_id := NULL;
      v_product := NULL;
      v_product_found := false;
      v_raw_product_id := btrim(COALESCE(v_item->>'product_id', ''));

      IF v_raw_product_id <> '' THEN
        SELECT * INTO v_product
        FROM public.products
        WHERE id::text = v_raw_product_id
        LIMIT 1;

        IF FOUND THEN
          IF v_product.is_visible IS FALSE THEN
            IF v_unavailable_product IS NULL THEN
              v_unavailable_product := COALESCE(NULLIF(v_product.name_ru, ''), NULLIF(v_product.name_en, ''), v_raw_product_id);
            END IF;
          ELSE
            v_product_found := true;
            BEGIN
              v_product_id := v_product.id::uuid;
            EXCEPTION WHEN OTHERS THEN
              v_product_id := NULL;
            END;
          END IF;
        END IF;
      END IF;

      v_product_name_ru := btrim(COALESCE(
        CASE WHEN v_product_found THEN NULLIF(v_product.name_ru, '') ELSE NULL END,
        NULLIF(v_item->>'product_name_ru', ''),
        NULLIF(v_item->>'name_ru', ''),
        ''
      ));
      v_product_name_en := btrim(COALESCE(
        CASE WHEN v_product_found THEN NULLIF(v_product.name_en, '') ELSE NULL END,
        NULLIF(v_item->>'product_name_en', ''),
        NULLIF(v_item->>'name_en', ''),
        ''
      ));
      v_product_name_kh := btrim(COALESCE(
        CASE WHEN v_product_found THEN NULLIF(v_product.name_kh, '') ELSE NULL END,
        NULLIF(v_item->>'product_name_kh', ''),
        NULLIF(v_item->>'name_kh', ''),
        ''
      ));

      v_product_title := btrim(COALESCE(
        NULLIF(v_product_name_ru, ''),
        NULLIF(v_item->>'product_title', ''),
        NULLIF(v_item->>'title', ''),
        NULLIF(v_product_name_en, ''),
        'Товар'
      ));
      IF length(v_product_title) > 200 THEN
        v_product_title := substring(v_product_title from 1 for 200);
      END IF;
      IF v_product_name_ru = '' THEN
        v_product_name_ru := v_product_title;
      END IF;

      v_product_category := btrim(COALESCE(
        CASE WHEN v_product_found THEN NULLIF(v_product.category, '') ELSE NULL END,
        NULLIF(v_item->>'product_category', ''),
        NULLIF(v_item->>'category', ''),
        'other'
      ));
      v_product_form := btrim(COALESCE(
        CASE WHEN v_product_found THEN NULLIF(v_product.form, '') ELSE NULL END,
        NULLIF(v_item->>'product_form', ''),
        NULLIF(v_item->>'form', ''),
        ''
      ));
      v_product_img_url := CASE
        WHEN v_product_found THEN btrim(COALESCE(v_product.img_url, ''))
        ELSE ''
      END;
      v_product_unit := CASE
        WHEN v_product_found THEN COALESCE(NULLIF(v_product.unit, ''), '1_kg')
        ELSE COALESCE(NULLIF(v_item->>'unit', ''), '1_kg')
      END;

      v_raw_qty := btrim(COALESCE(v_item->>'requested_qty', v_item->>'quantity', '1'));
      v_num_str := (regexp_match(v_raw_qty, '^([0-9]+(?:\.[0-9]+)?)'))[1];
      IF v_num_str IS NOT NULL AND v_num_str <> '' THEN
        v_quantity := v_num_str::NUMERIC;
      ELSE
        v_quantity := 1.0;
      END IF;

      IF v_quantity <= 0 OR v_quantity > 5000 THEN
        RAISE EXCEPTION 'Item quantity must be between 0.001 and 5000 (got: %)', v_quantity;
      END IF;

      v_unit := public.normalize_order_unit(COALESCE(v_item->>'unit', v_product_unit, 'kg'));

      v_item_comment := btrim(COALESCE(
        NULLIF(v_item->>'customer_comment', ''),
        NULLIF(v_item->>'comment', ''),
        ''
      ));
      IF length(v_item_comment) > 300 THEN
        v_item_comment := substring(v_item_comment from 1 for 300);
      END IF;

      v_item_usd := 0.00;
      IF v_product_found AND v_product.price IS NOT NULL AND v_product.price > 0 THEN
        v_base_unit_norm := lower(btrim(v_product_unit));
        IF v_base_unit_norm IN ('1_kg', 'kg', '1 кг', 'кг', '500_g', '250_g', '100_g', 'g', '500 г', '250 г', '100 г', 'г') THEN
          v_base_family := 'weight';
          v_base_amount := CASE
            WHEN v_base_unit_norm IN ('500_g', '500 г') THEN 0.5
            WHEN v_base_unit_norm IN ('250_g', '250 г') THEN 0.25
            WHEN v_base_unit_norm IN ('100_g', '100 г') THEN 0.1
            WHEN v_base_unit_norm IN ('g', 'г') THEN 0.001
            ELSE 1.0
          END;
        ELSIF v_base_unit_norm IN ('1_l', 'l', '1 л', '0_7_l', '0_5_l', '0_2_l', 'ml', 'мл') THEN
          v_base_family := 'volume';
          v_base_amount := CASE
            WHEN v_base_unit_norm = '0_7_l' THEN 0.7
            WHEN v_base_unit_norm = '0_5_l' THEN 0.5
            WHEN v_base_unit_norm = '0_2_l' THEN 0.2
            WHEN v_base_unit_norm IN ('ml', 'мл') THEN 0.001
            ELSE 1.0
          END;
        ELSIF v_base_unit_norm = '10_pcs' THEN
          v_base_family := 'pc';
          v_base_amount := 10.0;
        ELSE
          v_base_family := public.normalize_order_unit(v_base_unit_norm);
          v_base_amount := 1.0;
        END IF;

        IF v_unit IN ('kg', 'g') THEN
          v_req_family := 'weight';
          v_req_in_base := CASE WHEN v_unit = 'g' THEN v_quantity / 1000.0 ELSE v_quantity END;
        ELSIF v_unit IN ('l', 'ml') THEN
          v_req_family := 'volume';
          v_req_in_base := CASE WHEN v_unit = 'ml' THEN v_quantity / 1000.0 ELSE v_quantity END;
        ELSE
          v_req_family := v_unit;
          v_req_in_base := v_quantity;
        END IF;

        IF v_req_family = v_base_family AND v_base_amount > 0 THEN
          v_multiplier := v_req_in_base / v_base_amount;
          IF v_product.price >= 50 THEN
            v_item_usd := round(((v_product.price * v_multiplier) / v_khr_rate)::numeric, 2);
          ELSE
            v_item_usd := round((v_product.price * v_multiplier)::numeric, 2);
          END IF;
        ELSE
          v_item_usd := 0.00;
        END IF;
      END IF;

      v_items_total_usd := v_items_total_usd + v_item_usd;

      v_normalized_items := v_normalized_items || jsonb_build_array(jsonb_build_object(
        'product_id', v_product_id,
        'product_title', v_product_title,
        'product_name_ru', v_product_name_ru,
        'product_name_en', v_product_name_en,
        'product_name_kh', v_product_name_kh,
        'product_category', v_product_category,
        'product_form', v_product_form,
        'product_img_url', v_product_img_url,
        'quantity', v_quantity,
        'requested_qty', v_quantity,
        'unit', v_unit,
        'customer_comment', v_item_comment,
        'estimated_price', v_item_usd
      ));
    END LOOP;
  END IF;

  v_service_fee_usd := round((v_items_total_usd * (v_service_fee_percent / 100.0))::numeric, 2);
  v_grand_total_usd := round((v_items_total_usd + v_service_fee_usd + COALESCE(v_delivery_fee, 0.00))::numeric, 2);
  v_items_total_khr := round((v_items_total_usd * v_khr_rate)::numeric, 0);
  v_service_fee_khr := round((v_service_fee_usd * v_khr_rate)::numeric, 0);
  v_grand_total_khr := round((v_grand_total_usd * v_khr_rate)::numeric, 0);
  v_remaining_usd := GREATEST(0.00, round((v_min_order_usd - v_items_total_usd)::numeric, 2));
  v_is_below_min := (v_min_order_usd > 0) AND (v_items_total_usd < v_min_order_usd);

  RETURN jsonb_build_object(
    'min_order_usd', v_min_order_usd,
    'service_fee_percent', v_service_fee_percent,
    'khr_rate', v_khr_rate,
    'delivery_zone', v_delivery_zone,
    'delivery_fee', v_delivery_fee,
    'delivery_status', v_delivery_status,
    'is_blocked', v_is_blocked,
    'distance_km', v_distance_km,
    'market_items_total', v_items_total_usd,
    'market_items_total_khr', v_items_total_khr,
    'service_fee', v_service_fee_usd,
    'service_fee_khr', v_service_fee_khr,
    'grand_total', v_grand_total_usd,
    'grand_total_khr', v_grand_total_khr,
    'is_below_min', v_is_below_min,
    'remaining_usd', v_remaining_usd,
    'unavailable_product', v_unavailable_product,
    'items', v_normalized_items
  );
END;
$$;

REVOKE ALL ON FUNCTION public.calculate_order_quote(JSONB, NUMERIC, NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.calculate_order_quote(JSONB, NUMERIC, NUMERIC) TO anon, authenticated;

-- Update create_order() to enforce min_order_usd and reuse get_service_config + calculate_order_quote
CREATE OR REPLACE FUNCTION public.create_order(
  p_order_id UUID,
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_messenger TEXT,
  p_delivery_address TEXT,
  p_delivery_zone TEXT,
  p_customer_comment TEXT,
  p_replacement_policy TEXT,
  p_target_delivery_date DATE,
  p_items JSONB,
  p_delivery_lat NUMERIC DEFAULT NULL,
  p_delivery_lng NUMERIC DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_user_id UUID;
  v_order_id UUID;
  v_order_number TEXT;
  v_order_status TEXT := 'pending';
  v_delivery_zone TEXT;
  v_delivery_fee NUMERIC(10, 2);
  v_replacement_policy TEXT;
  v_customer_messenger TEXT;
  v_customer_name TEXT;
  v_customer_phone TEXT;
  v_delivery_address TEXT;
  v_customer_comment TEXT;
  v_distance_km NUMERIC;
  v_items_total_usd NUMERIC(10, 2) := 0.00;
  v_service_fee_usd NUMERIC(10, 2) := 0.00;
  v_grand_total_usd NUMERIC(10, 2) := 0.00;
  v_service_fee_percent NUMERIC(5, 2) := 10.00;
  v_min_order_usd NUMERIC(10, 2) := 10.00;
  v_last_order_at TIMESTAMPTZ;
  v_cfg JSONB;
  v_schedule JSONB;
  v_calc JSONB;
  v_min_delivery_date DATE;
  v_max_delivery_date DATE;
  v_target_delivery_date DATE;
  v_norm_item JSONB;
BEGIN
  -- 1. Verify authentication
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required: user must be signed in to create an order';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('create_order'), hashtext(v_user_id::text));

  -- 2. Idempotency check by p_order_id
  IF p_order_id IS NOT NULL THEN
    IF EXISTS (SELECT 1 FROM public.orders WHERE id = p_order_id AND user_id = v_user_id) THEN
      SELECT order_number, delivery_zone, delivery_fee, status, target_delivery_date,
             market_items_total, service_fee, grand_total
      INTO v_order_number, v_delivery_zone, v_delivery_fee, v_order_status, v_target_delivery_date,
           v_items_total_usd, v_service_fee_usd, v_grand_total_usd
      FROM public.orders
      WHERE id = p_order_id AND user_id = v_user_id;

      RETURN jsonb_build_object(
        'success', true,
        'order_id', p_order_id,
        'order_number', v_order_number,
        'delivery_zone', v_delivery_zone,
        'delivery_fee', v_delivery_fee,
        'market_items_total', v_items_total_usd,
        'service_fee', v_service_fee_usd,
        'grand_total', v_grand_total_usd,
        'target_delivery_date', v_target_delivery_date,
        'status', v_order_status,
        'idempotent', true
      );
    END IF;
  END IF;

  -- 3. Rate Limiting (60s cooldown)
  SELECT MAX(created_at) INTO v_last_order_at
  FROM public.orders
  WHERE user_id = v_user_id;

  IF v_last_order_at IS NOT NULL AND (now() - v_last_order_at) < INTERVAL '60 seconds' THEN
    RAISE EXCEPTION 'Rate limit exceeded: please wait 60 seconds before creating another order';
  END IF;

  -- 4. Active orders limit (max 5)
  IF (SELECT COUNT(*) FROM public.orders WHERE user_id = v_user_id AND status IN ('pending', 'new', 'accepted', 'clarify', 'shopping', 'purchasing', 'delivering')) >= 5 THEN
    RAISE EXCEPTION 'Active orders limit reached (maximum 5 concurrent orders)';
  END IF;

  -- 5. Input validation
  v_customer_name := btrim(COALESCE(p_customer_name, ''));
  IF length(v_customer_name) < 2 OR length(v_customer_name) > 100 THEN
    RAISE EXCEPTION 'Customer name must be between 2 and 100 characters';
  END IF;

  v_customer_phone := btrim(COALESCE(p_customer_phone, ''));
  IF length(v_customer_phone) < 6 OR length(v_customer_phone) > 50 THEN
    RAISE EXCEPTION 'Customer phone must be between 6 and 50 characters';
  END IF;

  v_delivery_address := btrim(COALESCE(p_delivery_address, ''));
  IF length(v_delivery_address) < 3 OR length(v_delivery_address) > 300 THEN
    RAISE EXCEPTION 'Delivery address must be between 3 and 300 characters';
  END IF;

  v_customer_messenger := btrim(COALESCE(p_customer_messenger, ''));
  IF length(v_customer_messenger) > 100 THEN
    RAISE EXCEPTION 'Customer messenger username cannot exceed 100 characters';
  END IF;

  v_customer_comment := btrim(COALESCE(p_customer_comment, ''));
  IF length(v_customer_comment) > 500 THEN
    RAISE EXCEPTION 'Customer comment cannot exceed 500 characters';
  END IF;

  v_replacement_policy := btrim(COALESCE(p_replacement_policy, 'call_to_agree'));
  IF v_replacement_policy NOT IN ('call_to_agree', 'picker_choice', 'do_not_replace', 'call', 'substitute', 'ignore') THEN
    v_replacement_policy := 'call_to_agree';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order items array cannot be empty';
  END IF;

  IF jsonb_array_length(p_items) > 50 THEN
    RAISE EXCEPTION 'Order items limit exceeded: maximum 50 items allowed per order';
  END IF;

  -- 6. Authoritative schedule & delivery/financial quote from unified server engine
  v_cfg := public.get_service_config(now());
  v_schedule := v_cfg->'schedule';
  v_min_delivery_date := (v_schedule->>'next_delivery_date')::DATE;
  v_max_delivery_date := (v_schedule->>'max_delivery_date')::DATE;

  IF p_target_delivery_date IS NULL OR p_target_delivery_date < v_min_delivery_date THEN
    v_target_delivery_date := v_min_delivery_date;
  ELSIF p_target_delivery_date > v_max_delivery_date THEN
    RAISE EXCEPTION 'Target delivery date cannot be more than 30 days ahead';
  ELSE
    v_target_delivery_date := p_target_delivery_date;
  END IF;

  v_calc := public.calculate_order_quote(p_items, p_delivery_lat, p_delivery_lng);

  IF COALESCE((v_calc->>'is_blocked')::boolean, false) THEN
    v_distance_km := NULLIF(v_calc->>'distance_km', '')::numeric;
    RAISE EXCEPTION 'Delivery address is outside delivery service radius (exceeds 10 km limit: % km)', round(COALESCE(v_distance_km, 10.1), 1);
  END IF;

  IF NULLIF(v_calc->>'unavailable_product', '') IS NOT NULL THEN
    RAISE EXCEPTION 'Product "%" is currently unavailable', v_calc->>'unavailable_product';
  END IF;

  v_min_order_usd := COALESCE((v_calc->>'min_order_usd')::numeric(10, 2), 10.00);
  v_items_total_usd := COALESCE((v_calc->>'market_items_total')::numeric(10, 2), 0.00);

  IF COALESCE((v_calc->>'is_below_min')::boolean, false) THEN
    RAISE EXCEPTION 'Minimum order amount is $% (current items total: $%)',
      trim(to_char(v_min_order_usd, 'FM999990.00')),
      trim(to_char(v_items_total_usd, 'FM999990.00'));
  END IF;

  v_delivery_zone := v_calc->>'delivery_zone';
  v_delivery_fee := COALESCE((v_calc->>'delivery_fee')::numeric(10, 2), 0.00);
  v_order_status := COALESCE(v_calc->>'delivery_status', 'pending');
  v_service_fee_percent := COALESCE((v_calc->>'service_fee_percent')::numeric(5, 2), 10.00);
  v_service_fee_usd := COALESCE((v_calc->>'service_fee')::numeric(10, 2), 0.00);
  v_grand_total_usd := COALESCE((v_calc->>'grand_total')::numeric(10, 2), 0.00);

  -- 7. Generate order number (RP-XXXXXX)
  v_order_number := 'RP-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6));

  -- 8. Insert order record
  v_order_id := COALESCE(p_order_id, gen_random_uuid());

  INSERT INTO public.orders (
    id,
    order_number,
    user_id,
    customer_name,
    customer_phone,
    customer_messenger,
    delivery_address,
    delivery_zone,
    delivery_fee,
    customer_notes,
    customer_comment,
    replacement_policy,
    status,
    target_delivery_date,
    delivery_lat,
    delivery_lng,
    market_items_total,
    estimated_total,
    service_fee,
    service_percent,
    grand_total,
    created_at,
    updated_at
  ) VALUES (
    v_order_id,
    v_order_number,
    v_user_id,
    v_customer_name,
    v_customer_phone,
    v_customer_messenger,
    v_delivery_address,
    v_delivery_zone,
    v_delivery_fee,
    v_customer_comment,
    v_customer_comment,
    v_replacement_policy,
    v_order_status,
    v_target_delivery_date,
    p_delivery_lat,
    p_delivery_lng,
    v_items_total_usd,
    v_items_total_usd,
    v_service_fee_usd,
    v_service_fee_percent,
    v_grand_total_usd,
    now(),
    now()
  );

  -- 9. Insert normalized order items from server quote
  FOR v_norm_item IN SELECT * FROM jsonb_array_elements(COALESCE(v_calc->'items', '[]'::jsonb))
  LOOP
    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_title,
      product_name_ru,
      product_name_en,
      product_name_kh,
      product_category,
      product_form,
      product_img_url,
      quantity,
      requested_qty,
      unit,
      customer_comment,
      estimated_price,
      actual_cost,
      status,
      created_at
    ) VALUES (
      v_order_id,
      NULLIF(v_norm_item->>'product_id', '')::uuid,
      v_norm_item->>'product_title',
      v_norm_item->>'product_name_ru',
      v_norm_item->>'product_name_en',
      v_norm_item->>'product_name_kh',
      v_norm_item->>'product_category',
      v_norm_item->>'product_form',
      v_norm_item->>'product_img_url',
      (v_norm_item->>'quantity')::numeric(10, 3),
      (v_norm_item->>'requested_qty')::numeric(10, 3),
      v_norm_item->>'unit',
      v_norm_item->>'customer_comment',
      (v_norm_item->>'estimated_price')::numeric(10, 2),
      0.00,
      'pending',
      now()
    );
  END LOOP;

  RETURN jsonb_build_object(
    'success', true,
    'order_id', v_order_id,
    'order_number', v_order_number,
    'delivery_zone', v_delivery_zone,
    'delivery_fee', v_delivery_fee,
    'market_items_total', v_items_total_usd,
    'service_fee', v_service_fee_usd,
    'grand_total', v_grand_total_usd,
    'target_delivery_date', v_target_delivery_date,
    'status', v_order_status
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_order(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, DATE, JSONB, NUMERIC, NUMERIC) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_order(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, DATE, JSONB, NUMERIC, NUMERIC) TO authenticated;
