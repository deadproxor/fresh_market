-- ============================================================================
-- FreshMarket / Riper Migration: 20261201020000_geo_gate_settings.sql
-- Description:
--   1. Начальное заполнение конфигурации гео-доступа витрины ('geo_gate')
--      в таблице public.service_settings (центр рынка, макс. радиус 12 км,
--      переключатель enabled для управления из панели администратора).
--   2. Подключение public.service_settings к публикации supabase_realtime
--      для мгновенного применения изменений на открытых витринах.
-- ============================================================================

INSERT INTO public.service_settings (key, value, description)
VALUES (
  'geo_gate',
  '{
    "enabled": true,
    "center_lat": 10.6120,
    "center_lng": 104.1780,
    "radius_km": 12
  }'::jsonb,
  'Ограничение доступа к витрине по геолокации (центр зоны и максимальный радиус в км)'
)
ON CONFLICT (key) DO NOTHING;

-- Гарантируем Realtime-публикацию для service_settings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'service_settings'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.service_settings;
  END IF;
END $$;
