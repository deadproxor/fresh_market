-- ============================================================================
-- FreshMarket / Riper Migration: 20261201000000_audit_v5_security_and_consistency.sql
-- Description (Audit v5 — Stage A):
--   1. RLS на public.products: скрытые товары (is_visible = false) недоступны
--      публичному чтению, но полностью доступны администратору.
--   2. public.create_order():
--      - Запрет заказа скрытых товаров (is_visible = false)
--      - Запрет подмены img_url и price/estimated_price со стороны клиента
--      - При отсутствии координат (lat/lng IS NULL) — статус 'clarify' и тариф zone_3
--        (исключает обход 10-км радиуса и подмену zone_1)
--      - Ограничение максимальной даты доставки (+30 дней)
--      - Переход на префикс номеров заказов 'RP-' (единообразно с витриной)
--   3. public.set_order_number(): префикс 'RP-'
--   4. public.cancel_order(): блокировка строки FOR UPDATE + атомарная проверка
--      статуса в UPDATE (устранение TOCTOU-гонки)
--   5. public.sync_products_from_dictionary(): усиленная проверка роли
--      (без обхода при auth.uid() IS NULL) и канонический unit = '1_kg'
--   6. Нормализация 4 legacy-форм ('Соус', 'Жидкий' -> 'Бутылка')
-- ============================================================================

-- 1. Обновление RLS-политики чтения каталога: скрываем is_visible = false от витрины
DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products" ON public.products
FOR SELECT TO public
USING (is_visible = true OR public.is_admin());

-- 2. Обновление триггера генерации номера заказа на префикс RP-
CREATE OR REPLACE FUNCTION public.set_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
    NEW.order_number := 'RP-' || to_char((now() AT TIME ZONE 'Asia/Phnom_Penh')::date, 'YYMMDD') || '-' || lpad(nextval('order_number_seq')::text, 3, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, auth, pg_temp;

-- 3. Защищённая серверная функция создания заказа public.create_order()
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
  v_zone_1_fee NUMERIC(10, 2) := 1.00;
  v_zone_2_fee NUMERIC(10, 2) := 2.00;
  v_zone_3_fee NUMERIC(10, 2) := 3.50;
  v_last_order_at TIMESTAMPTZ;
  v_local_time TIMESTAMP;
  v_local_date DATE;
  v_current_hour INT;
  v_min_delivery_date DATE;
  v_max_delivery_date DATE;
  v_target_delivery_date DATE;
  v_market_lat CONSTANT NUMERIC := 10.6120;
  v_market_lng CONSTANT NUMERIC := 104.1780;
BEGIN
  -- 1. Верификация аутентификации
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required: user must be signed in to create an order';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('create_order'), hashtext(v_user_id::text));

  -- 2. Идемпотентность по p_order_id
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

  -- 3. Защита от спама (Rate Limiting)
  SELECT MAX(created_at) INTO v_last_order_at
  FROM public.orders
  WHERE user_id = v_user_id;

  IF v_last_order_at IS NOT NULL AND (now() - v_last_order_at) < INTERVAL '3 seconds' THEN
    RAISE EXCEPTION 'Rate limit exceeded: please wait a few seconds before creating another order';
  END IF;

  -- 4. Лимит активных заказов (не более 5)
  IF (SELECT COUNT(*) FROM public.orders WHERE user_id = v_user_id AND status IN ('pending', 'new', 'accepted', 'clarify', 'shopping', 'purchasing', 'delivering')) >= 5 THEN
    RAISE EXCEPTION 'Active orders limit reached (maximum 5 concurrent orders)';
  END IF;

  -- 5. Валидация входных данных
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

  -- Валидация даты доставки с учетом местного времени рынка (UTC+7) и верхнего предела (+30 дней)
  v_local_time := timezone('Asia/Phnom_Penh', now());
  v_local_date := v_local_time::DATE;
  v_current_hour := EXTRACT(HOUR FROM v_local_time)::INT;

  IF v_current_hour >= 23 THEN
    v_min_delivery_date := v_local_date + INTERVAL '2 day';
  ELSE
    v_min_delivery_date := v_local_date + INTERVAL '1 day';
  END IF;
  v_max_delivery_date := v_local_date + INTERVAL '30 day';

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

  -- 6. Чтение курса KHR и динамических правил сервиса из service_settings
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
    SELECT
      COALESCE((value->>'service_fee_percent')::numeric, 10.00),
      COALESCE((value->'zones'->>'zone_1')::numeric, 1.00),
      COALESCE((value->'zones'->>'zone_2')::numeric, 2.00),
      COALESCE((value->'zones'->>'zone_3')::numeric, 3.50)
    INTO
      v_service_fee_percent,
      v_zone_1_fee,
      v_zone_2_fee,
      v_zone_3_fee
    FROM public.service_settings
    WHERE key = 'service_rules';

    IF v_service_fee_percent IS NULL OR v_service_fee_percent < 0 THEN v_service_fee_percent := 10.00; END IF;
    IF v_zone_1_fee IS NULL OR v_zone_1_fee < 0 THEN v_zone_1_fee := 1.00; END IF;
    IF v_zone_2_fee IS NULL OR v_zone_2_fee < 0 THEN v_zone_2_fee := 2.00; END IF;
    IF v_zone_3_fee IS NULL OR v_zone_3_fee < 0 THEN v_zone_3_fee := 3.50; END IF;
  EXCEPTION WHEN OTHERS THEN
    v_service_fee_percent := 10.00;
    v_zone_1_fee := 1.00;
    v_zone_2_fee := 2.00;
    v_zone_3_fee := 3.50;
  END;

  -- 7. Серверный расчет расстояния и зоны доставки (радиус 10 км)
  --    Если координаты не переданы — заказ переводится в статус 'clarify' с максимальным базовым тарифом,
  --    чтобы исключить подмену zone_1 и обход лимита радиуса.
  IF p_delivery_lat IS NOT NULL AND p_delivery_lng IS NOT NULL THEN
    IF p_delivery_lat < 8.0 OR p_delivery_lat > 15.0 OR p_delivery_lng < 100.0 OR p_delivery_lng > 110.0 THEN
      RAISE EXCEPTION 'Delivery coordinates are out of region bounds (lat: %, lng: %)', p_delivery_lat, p_delivery_lng;
    END IF;

    v_distance_km := (
      6371 * acos(
        least(1.0, greatest(-1.0,
          cos(radians(v_market_lat)) * cos(radians(p_delivery_lat)) *
          cos(radians(p_delivery_lng) - radians(v_market_lng)) +
          sin(radians(v_market_lat)) * sin(radians(p_delivery_lat))
        ))
      )
    ) * 1.25;

    IF v_distance_km <= 1.0 THEN
      v_delivery_zone := 'zone_1';
      v_delivery_fee := v_zone_1_fee;
      v_order_status := 'pending';
    ELSIF v_distance_km <= 3.0 THEN
      v_delivery_zone := 'zone_2';
      v_delivery_fee := v_zone_2_fee;
      v_order_status := 'pending';
    ELSIF v_distance_km <= 6.0 THEN
      v_delivery_zone := 'zone_3';
      v_delivery_fee := v_zone_3_fee;
      v_order_status := 'pending';
    ELSIF v_distance_km <= 10.0 THEN
      v_delivery_zone := 'zone_outside';
      v_delivery_fee := v_zone_3_fee;
      v_order_status := 'clarify';
    ELSE
      RAISE EXCEPTION 'Delivery address is outside delivery service radius (exceeds 10 km limit: % km)', round(v_distance_km::numeric, 1);
    END IF;
  ELSE
    v_delivery_zone := 'zone_outside';
    v_delivery_fee := v_zone_3_fee;
    v_order_status := 'clarify';
  END IF;

  -- 8. Генерация читаемого номера заказа (RP-XXXXXX)
  v_order_number := 'RP-' || upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6));

  -- 9. Создание записи в таблице orders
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

  -- 10. Валидация, обогащение из products (только видимые товары) и вставка позиций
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

    -- Приоритет данных из БД; для img_url клиентские значения полностью игнорируются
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

    -- Парсинг количества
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

    -- Канонизация размерности позиции заказа
    v_unit := public.normalize_order_unit(COALESCE(v_item->>'unit', v_product_unit, 'kg'));

    v_item_comment := btrim(COALESCE(
      NULLIF(v_item->>'customer_comment', ''),
      NULLIF(v_item->>'comment', ''),
      ''
    ));
    IF length(v_item_comment) > 300 THEN
      v_item_comment := substring(v_item_comment from 1 for 300);
    END IF;

    -- Расчёт ориентировочной стоимости строго по цене из БД (без доверия клиентским ценам)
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

  -- 11. Обновление итоговых сумм заказа (товары + динамический сервисный сбор + доставка)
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

-- 4. Атомарная отмена заказа с блокировкой FOR UPDATE (устранение TOCTOU-гонки)
CREATE OR REPLACE FUNCTION public.cancel_order(
  p_order_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_user_id UUID;
  v_order_status TEXT;
  v_order_number TEXT;
  v_updated_rows INT := 0;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required: user must be signed in to cancel an order';
  END IF;

  SELECT status, order_number INTO v_order_status, v_order_number
  FROM public.orders
  WHERE id = p_order_id AND (user_id = v_user_id OR public.is_admin())
  FOR UPDATE;

  IF v_order_status IS NULL THEN
    RAISE EXCEPTION 'Order not found or access denied';
  END IF;

  IF v_order_status IN ('completed', 'cancelled', 'rejected') THEN
    RAISE EXCEPTION 'Order is already closed (status: %)', v_order_status;
  END IF;

  IF v_order_status IN ('shopping', 'purchasing', 'delivering') THEN
    RAISE EXCEPTION 'Order is already being shopped or delivered. Please contact support to cancel.';
  END IF;

  UPDATE public.orders
  SET status = 'cancelled',
      updated_at = now()
  WHERE id = p_order_id
    AND status NOT IN ('shopping', 'purchasing', 'delivering', 'completed', 'cancelled', 'rejected');

  GET DIAGNOSTICS v_updated_rows = ROW_COUNT;
  IF v_updated_rows = 0 THEN
    RAISE EXCEPTION 'Order status changed concurrently and can no longer be cancelled';
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'order_id', p_order_id,
    'order_number', v_order_number,
    'status', 'cancelled'
  );
END;
$$;

REVOKE ALL ON FUNCTION public.cancel_order(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cancel_order(UUID) TO authenticated;

-- 5. Усиление проверки прав и канонический unit = '1_kg' в sync_products_from_dictionary()
CREATE OR REPLACE FUNCTION public.sync_products_from_dictionary(
  p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_item JSONB;
  v_ru TEXT;
  v_en TEXT;
  v_kh TEXT;
  v_ua TEXT;
  v_fr TEXT;
  v_cat TEXT;
  v_form TEXT;
  v_desc TEXT;
  v_img_url TEXT;
  v_en_norm TEXT;
  v_ru_norm TEXT;
  v_kh_base TEXT;
  v_kh_p1 TEXT;
  v_kh_p2 TEXT;
  v_en_p1 TEXT;
  v_en_p2 TEXT;
  v_ru_p1 TEXT;
  v_ru_p2 TEXT;
  v_existing_id TEXT;
  v_new_id TEXT;
  v_matched_ids TEXT[] := ARRAY[]::TEXT[];
  v_inserted_count INT := 0;
  v_updated_count INT := 0;
  v_dedup_count INT := 0;
  v_dup_rec RECORD;
BEGIN
  -- Разрешаем вызов только привилегированным ролям БД (SQL Editor / service_role) или администратору
  IF current_user NOT IN ('postgres', 'supabase_admin')
     AND COALESCE(current_setting('role', true), '') <> 'service_role'
     AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access denied: admin role required to synchronize product dictionary';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' THEN
    RAISE EXCEPTION 'Invalid payload: p_items must be a JSONB array';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('sync_products_from_dictionary'));

  -- Шаг А1: Очистка дубликатов по lower(name_en)
  FOR v_dup_rec IN
    WITH ranked AS (
      SELECT
        id::text AS id_text,
        FIRST_VALUE(id::text) OVER (
          PARTITION BY lower(btrim(name_en))
          ORDER BY
            (img_url IS NOT NULL AND btrim(img_url) <> '') DESC,
            (price IS NOT NULL) DESC,
            created_at ASC,
            id::text ASC
        ) AS keep_id,
        ROW_NUMBER() OVER (
          PARTITION BY lower(btrim(name_en))
          ORDER BY
            (img_url IS NOT NULL AND btrim(img_url) <> '') DESC,
            (price IS NOT NULL) DESC,
            created_at ASC,
            id::text ASC
        ) AS rn
      FROM public.products
      WHERE name_en IS NOT NULL AND btrim(name_en) <> ''
    )
    SELECT id_text AS dup_id, keep_id
    FROM ranked
    WHERE rn > 1
  LOOP
    BEGIN
      EXECUTE 'UPDATE public.order_items SET product_id = $1::uuid WHERE product_id::text = $2'
      USING v_dup_rec.keep_id, v_dup_rec.dup_id;
    EXCEPTION WHEN OTHERS THEN
      EXECUTE 'UPDATE public.order_items SET product_id = $1 WHERE product_id::text = $2'
      USING v_dup_rec.keep_id, v_dup_rec.dup_id;
    END;

    DELETE FROM public.products
    WHERE id::text = v_dup_rec.dup_id;

    v_dedup_count := v_dedup_count + 1;
  END LOOP;

  -- Шаг А2: Очистка дубликатов по паре (category, кхмерская основа name_kh)
  FOR v_dup_rec IN
    WITH ranked_kh AS (
      SELECT
        id::text AS id_text,
        FIRST_VALUE(id::text) OVER (
          PARTITION BY lower(btrim(COALESCE(category, ''))), lower(btrim(split_part(name_kh, '(', 1)))
          ORDER BY
            (img_url IS NOT NULL AND btrim(img_url) <> '') DESC,
            (price IS NOT NULL) DESC,
            created_at DESC,
            id::text ASC
        ) AS keep_id,
        ROW_NUMBER() OVER (
          PARTITION BY lower(btrim(COALESCE(category, ''))), lower(btrim(split_part(name_kh, '(', 1)))
          ORDER BY
            (img_url IS NOT NULL AND btrim(img_url) <> '') DESC,
            (price IS NOT NULL) DESC,
            created_at DESC,
            id::text ASC
        ) AS rn
      FROM public.products
      WHERE name_kh IS NOT NULL AND btrim(split_part(name_kh, '(', 1)) <> ''
    )
    SELECT id_text AS dup_id, keep_id
    FROM ranked_kh
    WHERE rn > 1
  LOOP
    BEGIN
      EXECUTE 'UPDATE public.order_items SET product_id = $1::uuid WHERE product_id::text = $2'
      USING v_dup_rec.keep_id, v_dup_rec.dup_id;
    EXCEPTION WHEN OTHERS THEN
      EXECUTE 'UPDATE public.order_items SET product_id = $1 WHERE product_id::text = $2'
      USING v_dup_rec.keep_id, v_dup_rec.dup_id;
    END;

    DELETE FROM public.products
    WHERE id::text = v_dup_rec.dup_id;

    v_dedup_count := v_dedup_count + 1;
  END LOOP;

  -- Шаг Б: Upsert / Merge позиций словаря
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_ru := btrim(COALESCE(v_item->>'ru', ''));
    v_en := btrim(COALESCE(v_item->>'en', ''));
    v_kh := btrim(COALESCE(v_item->>'kh', ''));
    v_ua := btrim(COALESCE(v_item->>'ua', v_ru));
    v_fr := btrim(COALESCE(v_item->>'fr', v_en));
    v_cat := btrim(COALESCE(NULLIF(v_item->>'cat', ''), 'other'));
    v_form := btrim(COALESCE(NULLIF(v_item->>'form', ''), 'Целый'));
    IF v_form IN ('Соус', 'Жидкий') THEN
      v_form := 'Бутылка';
    END IF;
    v_desc := btrim(COALESCE(v_item->>'desc', ''));
    v_img_url := btrim(COALESCE(v_item->>'img_url', ''));

    IF v_ru = '' AND v_en = '' THEN
      CONTINUE;
    END IF;

    v_en_norm := lower(v_en);
    v_ru_norm := lower(v_ru);
    v_kh_base := lower(btrim(split_part(v_kh, '(', 1)));
    v_kh_p1 := lower(btrim(split_part(v_kh_base, '/', 1)));
    v_kh_p2 := CASE WHEN position('/' in v_kh_base) > 0 THEN lower(btrim(split_part(v_kh_base, '/', 2))) ELSE '' END;

    v_en_p1 := lower(btrim(split_part(v_en, '/', 1)));
    v_en_p2 := CASE WHEN position('/' in v_en) > 0 THEN lower(btrim(split_part(v_en, '/', 2))) ELSE '' END;
    v_ru_p1 := lower(btrim(split_part(v_ru, '/', 1)));
    v_ru_p2 := CASE WHEN position('/' in v_ru) > 0 THEN lower(btrim(split_part(v_ru, '/', 2))) ELSE '' END;

    IF v_en_p2 IN ('offal') THEN v_en_p2 := ''; END IF;
    IF v_ru_p2 IN ('субпродукты') THEN v_ru_p2 := ''; END IF;

    v_existing_id := NULL;

    SELECT p.id::text INTO v_existing_id
    FROM public.products p
    WHERE NOT (p.id::text = ANY(v_matched_ids))
      AND (
        lower(btrim(p.name_en)) = v_en_norm
        OR lower(btrim(p.name_ru)) = v_ru_norm
        OR (v_en_p1 <> '' AND (lower(btrim(p.name_en)) = v_en_p1 OR lower(btrim(split_part(p.name_en, '/', 1))) = v_en_p1))
        OR (v_en_p2 <> '' AND (lower(btrim(p.name_en)) = v_en_p2 OR lower(btrim(split_part(p.name_en, '/', 1))) = v_en_p2))
        OR (v_ru_p1 <> '' AND (lower(btrim(p.name_ru)) = v_ru_p1 OR lower(btrim(split_part(p.name_ru, '/', 1))) = v_ru_p1))
        OR (v_ru_p2 <> '' AND (lower(btrim(p.name_ru)) = v_ru_p2 OR lower(btrim(split_part(p.name_ru, '/', 1))) = v_ru_p2))
        OR (
          v_kh_base <> ''
          AND p.name_kh IS NOT NULL
          AND btrim(p.name_kh) <> ''
          AND lower(btrim(COALESCE(p.category, ''))) = lower(v_cat)
          AND (
            lower(btrim(split_part(p.name_kh, '(', 1))) = v_kh_base
            OR (v_kh_p1 <> '' AND lower(btrim(split_part(p.name_kh, '(', 1))) = v_kh_p1)
            OR (v_kh_p2 <> '' AND lower(btrim(split_part(p.name_kh, '(', 1))) = v_kh_p2)
          )
        )
      )
    ORDER BY
      (lower(btrim(p.name_en)) = v_en_norm) DESC,
      (lower(btrim(p.name_ru)) = v_ru_norm) DESC,
      (p.img_url IS NOT NULL AND btrim(p.img_url) <> '') DESC,
      (p.price IS NOT NULL) DESC,
      p.created_at ASC
    LIMIT 1;

    IF v_existing_id IS NOT NULL THEN
      UPDATE public.products
      SET
        name_ru = CASE WHEN v_ru <> '' THEN v_ru ELSE name_ru END,
        name_en = CASE WHEN v_en <> '' THEN v_en ELSE name_en END,
        category = v_cat,
        form = COALESCE(NULLIF(v_form, ''), form, 'Целый'),
        name_kh = CASE WHEN v_kh <> '' THEN v_kh ELSE name_kh END,
        name_ua = CASE WHEN v_ua <> '' THEN v_ua ELSE COALESCE(name_ua, name_ru) END,
        name_fr = CASE WHEN v_fr <> '' THEN v_fr ELSE COALESCE(name_fr, name_en) END,
        description = CASE
          WHEN description IS NULL OR btrim(description) = '' THEN v_desc
          ELSE description
        END,
        img_url = CASE
          WHEN (img_url IS NULL OR btrim(img_url) = '') AND v_img_url <> '' THEN v_img_url
          ELSE img_url
        END
      WHERE id::text = v_existing_id;

      v_matched_ids := array_append(v_matched_ids, v_existing_id);
      v_updated_count := v_updated_count + 1;
    ELSE
      INSERT INTO public.products (
        name_ru,
        name_en,
        name_kh,
        name_ua,
        name_fr,
        category,
        form,
        description,
        img_url,
        price,
        unit,
        price_currency
      ) VALUES (
        v_ru,
        v_en,
        v_kh,
        v_ua,
        v_fr,
        v_cat,
        v_form,
        v_desc,
        NULLIF(v_img_url, ''),
        NULL,
        '1_kg',
        'KHR'
      )
      RETURNING id::text INTO v_new_id;

      v_matched_ids := array_append(v_matched_ids, v_new_id);
      v_inserted_count := v_inserted_count + 1;
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'success', true,
    'inserted', v_inserted_count,
    'updated', v_updated_count,
    'deduplicated', v_dedup_count,
    'total_processed', v_inserted_count + v_updated_count
  );
END;
$$;

REVOKE ALL ON FUNCTION public.sync_products_from_dictionary(JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_products_from_dictionary(JSONB) TO authenticated;

-- 6. Нормализация 4 legacy-форм в таблице products ('Соус', 'Жидкий' -> 'Бутылка')
UPDATE public.products
SET form = 'Бутылка'
WHERE form IN ('Соус', 'Жидкий');
