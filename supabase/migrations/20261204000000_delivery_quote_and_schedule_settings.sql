-- ============================================================================
-- FreshMarket / Riper Migration: 20261204000000_delivery_quote_and_schedule_settings.sql
-- Description:
--   1. Extend public.get_delivery_schedule(p_now) to read both cutoff_time and
--      reopen_time from service_settings ('service_rules').
--   2. Add public.calculate_delivery_quote(p_lat, p_lng) as the single server
--      authority for delivery distance, zone, fee, and boundary status using
--      dynamic service_rules.zones tariffs.
--   3. Update public.create_order() to use both get_delivery_schedule() and
--      calculate_delivery_quote(), eliminating client/server fee & zone drift.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_delivery_schedule(
  p_now TIMESTAMPTZ DEFAULT now()
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_ref_now TIMESTAMPTZ := COALESCE(p_now, now());
  v_local_time TIMESTAMP;
  v_local_date DATE;
  v_current_hour INT;
  v_current_minute INT;
  v_current_mins INT;
  v_cutoff_raw TEXT := '23:00';
  v_reopen_raw TEXT := '05:00';
  v_parts TEXT[];
  v_cutoff_hour INT := 23;
  v_cutoff_minute INT := 0;
  v_cutoff_mins INT;
  v_reopen_hour INT := 5;
  v_reopen_minute INT := 0;
  v_reopen_mins INT;
  v_is_night_cutoff BOOLEAN;
  v_next_delivery_date DATE;
  v_max_delivery_date DATE;
BEGIN
  BEGIN
    SELECT
      NULLIF(btrim(value->>'cutoff_time'), ''),
      NULLIF(btrim(value->>'reopen_time'), '')
    INTO v_cutoff_raw, v_reopen_raw
    FROM public.service_settings
    WHERE key = 'service_rules';
  EXCEPTION WHEN OTHERS THEN
    v_cutoff_raw := '23:00';
    v_reopen_raw := '05:00';
  END;

  IF v_cutoff_raw IS NOT NULL AND v_cutoff_raw ~ '^\d{1,2}:\d{2}$' THEN
    v_parts := string_to_array(v_cutoff_raw, ':');
    v_cutoff_hour := v_parts[1]::INT;
    v_cutoff_minute := v_parts[2]::INT;
    IF v_cutoff_hour < 0 OR v_cutoff_hour > 23 THEN v_cutoff_hour := 23; END IF;
    IF v_cutoff_minute < 0 OR v_cutoff_minute > 59 THEN v_cutoff_minute := 0; END IF;
  END IF;

  IF v_reopen_raw IS NOT NULL AND v_reopen_raw ~ '^\d{1,2}:\d{2}$' THEN
    v_parts := string_to_array(v_reopen_raw, ':');
    v_reopen_hour := v_parts[1]::INT;
    v_reopen_minute := v_parts[2]::INT;
    IF v_reopen_hour < 0 OR v_reopen_hour > 23 THEN v_reopen_hour := 5; END IF;
    IF v_reopen_minute < 0 OR v_reopen_minute > 59 THEN v_reopen_minute := 0; END IF;
  END IF;

  v_cutoff_mins := v_cutoff_hour * 60 + v_cutoff_minute;
  v_reopen_mins := v_reopen_hour * 60 + v_reopen_minute;
  v_local_time := timezone('Asia/Phnom_Penh', v_ref_now);
  v_local_date := v_local_time::DATE;
  v_current_hour := EXTRACT(HOUR FROM v_local_time)::INT;
  v_current_minute := EXTRACT(MINUTE FROM v_local_time)::INT;
  v_current_mins := v_current_hour * 60 + v_current_minute;

  IF v_cutoff_mins > v_reopen_mins THEN
    v_is_night_cutoff := (v_current_mins >= v_cutoff_mins) OR (v_current_mins < v_reopen_mins);
  ELSIF v_cutoff_mins < v_reopen_mins THEN
    v_is_night_cutoff := (v_current_mins >= v_cutoff_mins) AND (v_current_mins < v_reopen_mins);
  ELSE
    v_is_night_cutoff := false;
  END IF;

  IF v_current_mins >= v_cutoff_mins THEN
    v_next_delivery_date := (v_local_date + INTERVAL '2 day')::DATE;
  ELSE
    v_next_delivery_date := (v_local_date + INTERVAL '1 day')::DATE;
  END IF;

  v_max_delivery_date := (v_local_date + INTERVAL '30 day')::DATE;

  RETURN jsonb_build_object(
    'market_timezone', 'Asia/Phnom_Penh',
    'utc_offset_minutes', 420,
    'cutoff_time', to_char(make_time(v_cutoff_hour, v_cutoff_minute, 0), 'HH24:MI'),
    'reopen_time', to_char(make_time(v_reopen_hour, v_reopen_minute, 0), 'HH24:MI'),
    'market_date', to_char(v_local_date, 'YYYY-MM-DD'),
    'market_hour', v_current_hour,
    'market_minute', v_current_minute,
    'is_night_cutoff', v_is_night_cutoff,
    'next_delivery_date', to_char(v_next_delivery_date, 'YYYY-MM-DD'),
    'max_delivery_date', to_char(v_max_delivery_date, 'YYYY-MM-DD'),
    'server_now', to_char(v_ref_now AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'server_now_ms', floor(extract(epoch FROM v_ref_now) * 1000)::BIGINT
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_delivery_schedule(TIMESTAMPTZ) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_delivery_schedule(TIMESTAMPTZ) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.calculate_delivery_quote(
  p_lat NUMERIC DEFAULT NULL,
  p_lng NUMERIC DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_zone_1_fee NUMERIC(10, 2) := 1.00;
  v_zone_2_fee NUMERIC(10, 2) := 2.00;
  v_zone_3_fee NUMERIC(10, 2) := 3.50;
  v_market_lat CONSTANT NUMERIC := 10.6120;
  v_market_lng CONSTANT NUMERIC := 104.1780;
  v_distance_km NUMERIC(10, 2) := NULL;
  v_delivery_zone TEXT := 'zone_outside';
  v_delivery_fee NUMERIC(10, 2);
  v_status TEXT := 'clarify';
  v_is_outside_city BOOLEAN := true;
  v_is_blocked BOOLEAN := false;
BEGIN
  BEGIN
    SELECT
      COALESCE((value->'zones'->>'zone_1')::numeric, 1.00),
      COALESCE((value->'zones'->>'zone_2')::numeric, 2.00),
      COALESCE((value->'zones'->>'zone_3')::numeric, 3.50)
    INTO v_zone_1_fee, v_zone_2_fee, v_zone_3_fee
    FROM public.service_settings
    WHERE key = 'service_rules';

    IF v_zone_1_fee IS NULL OR v_zone_1_fee < 0 THEN v_zone_1_fee := 1.00; END IF;
    IF v_zone_2_fee IS NULL OR v_zone_2_fee < 0 THEN v_zone_2_fee := 2.00; END IF;
    IF v_zone_3_fee IS NULL OR v_zone_3_fee < 0 THEN v_zone_3_fee := 3.50; END IF;
  EXCEPTION WHEN OTHERS THEN
    v_zone_1_fee := 1.00;
    v_zone_2_fee := 2.00;
    v_zone_3_fee := 3.50;
  END;

  IF p_lat IS NULL OR p_lng IS NULL THEN
    RETURN jsonb_build_object(
      'distance_km', NULL,
      'delivery_zone', 'zone_outside',
      'delivery_fee', v_zone_3_fee,
      'status', 'clarify',
      'is_outside_city', true,
      'is_blocked', false,
      'zones', jsonb_build_object('zone_1', v_zone_1_fee, 'zone_2', v_zone_2_fee, 'zone_3', v_zone_3_fee)
    );
  END IF;

  IF p_lat < 8.0 OR p_lat > 15.0 OR p_lng < 100.0 OR p_lng > 110.0 THEN
    RAISE EXCEPTION 'Delivery coordinates are out of region bounds (lat: %, lng: %)', p_lat, p_lng;
  END IF;

  v_distance_km := round((
    (
      6371 * acos(
        least(1.0, greatest(-1.0,
          cos(radians(v_market_lat)) * cos(radians(p_lat)) *
          cos(radians(p_lng) - radians(v_market_lng)) +
          sin(radians(v_market_lat)) * sin(radians(p_lat))
        ))
      )
    ) * 1.25
  )::numeric, 2);

  IF v_distance_km <= 1.0 THEN
    v_delivery_zone := 'zone_1';
    v_delivery_fee := v_zone_1_fee;
    v_status := 'pending';
    v_is_outside_city := false;
    v_is_blocked := false;
  ELSIF v_distance_km <= 3.0 THEN
    v_delivery_zone := 'zone_2';
    v_delivery_fee := v_zone_2_fee;
    v_status := 'pending';
    v_is_outside_city := false;
    v_is_blocked := false;
  ELSIF v_distance_km <= 6.0 THEN
    v_delivery_zone := 'zone_3';
    v_delivery_fee := v_zone_3_fee;
    v_status := 'pending';
    v_is_outside_city := false;
    v_is_blocked := false;
  ELSIF v_distance_km <= 10.0 THEN
    v_delivery_zone := 'zone_outside';
    v_delivery_fee := v_zone_3_fee;
    v_status := 'clarify';
    v_is_outside_city := true;
    v_is_blocked := false;
  ELSE
    v_delivery_zone := 'zone_outside';
    v_delivery_fee := 0.00;
    v_status := 'blocked';
    v_is_outside_city := true;
    v_is_blocked := true;
  END IF;

  RETURN jsonb_build_object(
    'distance_km', v_distance_km,
    'delivery_zone', v_delivery_zone,
    'delivery_fee', v_delivery_fee,
    'status', v_status,
    'is_outside_city', v_is_outside_city,
    'is_blocked', v_is_blocked,
    'zones', jsonb_build_object('zone_1', v_zone_1_fee, 'zone_2', v_zone_2_fee, 'zone_3', v_zone_3_fee)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.calculate_delivery_quote(NUMERIC, NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.calculate_delivery_quote(NUMERIC, NUMERIC) TO anon, authenticated;

-- Update create_order() to resolve both schedule and delivery quote through unified server rules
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
  v_item JSONB;
  v_product public.products%ROWTYPE;
  v_product_found BOOLEAN := false;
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
  v_khr_rate NUMERIC(10, 2) := 4000.00;
  v_service_fee_percent NUMERIC(5, 2) := 10.00;
  v_last_order_at TIMESTAMPTZ;
  v_schedule JSONB;
  v_quote JSONB;
  v_min_delivery_date DATE;
  v_max_delivery_date DATE;
  v_target_delivery_date DATE;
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

  -- Authoritative delivery date bounds from unified server rule in Asia/Phnom_Penh
  v_schedule := public.get_delivery_schedule(now());
  v_min_delivery_date := (v_schedule->>'next_delivery_date')::DATE;
  v_max_delivery_date := (v_schedule->>'max_delivery_date')::DATE;

  IF p_target_delivery_date IS NULL OR p_target_delivery_date < v_min_delivery_date THEN
    v_target_delivery_date := v_min_delivery_date;
  ELSIF p_target_delivery_date > v_max_delivery_date THEN
    RAISE EXCEPTION 'Target delivery date cannot be more than 30 days ahead';
  ELSE
    v_target_delivery_date := p_target_delivery_date;
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order items array cannot be empty';
  END IF;

  IF jsonb_array_length(p_items) > 50 THEN
    RAISE EXCEPTION 'Order items limit exceeded: maximum 50 items allowed per order';
  END IF;

  -- 6. Read KHR exchange rate & service_fee_percent from service_settings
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
    SELECT COALESCE((value->>'service_fee_percent')::numeric, 10.00)
    INTO v_service_fee_percent
    FROM public.service_settings
    WHERE key = 'service_rules';
    IF v_service_fee_percent IS NULL OR v_service_fee_percent < 0 THEN
      v_service_fee_percent := 10.00;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    v_service_fee_percent := 10.00;
  END;

  -- 7. Unified server-side delivery zone & fee calculation
  v_quote := public.calculate_delivery_quote(p_delivery_lat, p_delivery_lng);
  IF COALESCE((v_quote->>'is_blocked')::boolean, false) THEN
    v_distance_km := NULLIF(v_quote->>'distance_km', '')::numeric;
    RAISE EXCEPTION 'Delivery address is outside delivery service radius (exceeds 10 km limit: % km)', round(COALESCE(v_distance_km, 10.1), 1);
  END IF;

  v_delivery_zone := v_quote->>'delivery_zone';
  v_delivery_fee := (v_quote->>'delivery_fee')::numeric(10, 2);
  v_order_status := v_quote->>'status';

  -- 8. Generate order number (RP-XXXXXX)
  v_order_number := 'RP-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6));

  -- 9. Insert order record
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
    service_percent,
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
    v_service_fee_percent,
    now(),
    now()
  );

  -- 10. Validate and insert order items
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
          RAISE EXCEPTION 'Product "%" is currently unavailable', COALESCE(NULLIF(v_product.name_ru, ''), NULLIF(v_product.name_en, ''), v_raw_product_id);
        END IF;
        v_product_found := true;
        BEGIN
          v_product_id := v_product.id::uuid;
        EXCEPTION WHEN OTHERS THEN
          v_product_id := NULL;
        END;
      END IF;
    END IF;

    v_product_name_ru := btrim(COALESCE(
      NULLIF(v_product.name_ru, ''),
      NULLIF(v_item->>'product_name_ru', ''),
      NULLIF(v_item->>'name_ru', ''),
      ''
    ));
    v_product_name_en := btrim(COALESCE(
      NULLIF(v_product.name_en, ''),
      NULLIF(v_item->>'product_name_en', ''),
      NULLIF(v_item->>'name_en', ''),
      ''
    ));
    v_product_name_kh := btrim(COALESCE(
      NULLIF(v_product.name_kh, ''),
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
      NULLIF(v_product.category, ''),
      NULLIF(v_item->>'product_category', ''),
      NULLIF(v_item->>'category', ''),
      'other'
    ));
    v_product_form := btrim(COALESCE(
      NULLIF(v_product.form, ''),
      NULLIF(v_item->>'product_form', ''),
      NULLIF(v_item->>'form', ''),
      ''
    ));
    v_product_img_url := CASE
      WHEN v_product_found THEN btrim(COALESCE(v_product.img_url, ''))
      ELSE ''
    END;
    v_product_unit := COALESCE(NULLIF(v_product.unit, ''), '1_kg');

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
      v_product_id,
      v_product_title,
      v_product_name_ru,
      v_product_name_en,
      v_product_name_kh,
      v_product_category,
      v_product_form,
      v_product_img_url,
      v_quantity,
      v_quantity,
      v_unit,
      v_item_comment,
      v_item_usd,
      0.00,
      'pending',
      now()
    );
  END LOOP;

  -- 11. Update order financial totals
  v_service_fee_usd := round((v_items_total_usd * (v_service_fee_percent / 100.0))::numeric, 2);
  v_grand_total_usd := round((v_items_total_usd + v_service_fee_usd + v_delivery_fee)::numeric, 2);

  UPDATE public.orders
  SET estimated_total = v_items_total_usd,
      market_items_total = v_items_total_usd,
      service_fee = v_service_fee_usd,
      service_percent = v_service_fee_percent,
      grand_total = v_grand_total_usd
  WHERE id = v_order_id;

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
