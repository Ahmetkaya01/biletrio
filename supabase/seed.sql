-- path: supabase/seed.sql
-- Seed data for end-to-end flow testing.
-- Prerequisite: run schema.sql first, then create an auth user and paste its UUID below.
--
-- Option A (recommended): Sign up via the app as organizer@biletrio.local,
-- then UPDATE that profile's role to organizer and use its id as organizer_id.
--
-- Option B: Replace :organizer_id below after creating a user in Supabase Auth dashboard.

-- Demo organizer profile (requires matching auth.users row)
-- After signing up organizer@biletrio.test, run:
--   UPDATE public.profiles SET role = 'organizer' WHERE email = 'organizer@biletrio.test';

DO $$
DECLARE
  v_organizer_id uuid;
BEGIN
  SELECT id INTO v_organizer_id
  FROM public.profiles
  WHERE role = 'organizer'
  ORDER BY created_at
  LIMIT 1;

  IF v_organizer_id IS NULL THEN
    SELECT id INTO v_organizer_id
    FROM public.profiles
    ORDER BY created_at
    LIMIT 1;

    IF v_organizer_id IS NULL THEN
      RAISE NOTICE 'No profiles found. Sign up once in the app, then re-run seed.sql';
      RETURN;
    END IF;

    UPDATE public.profiles
    SET role = 'organizer'
    WHERE id = v_organizer_id;
  END IF;

  INSERT INTO public.events (
    title, slug, description, type, price,
    total_capacity, remaining_capacity, meta_data, itinerary,
    organizer_id, status
  )
  VALUES
  (
    'Meltem Açık Hava Konseri',
    'meltem-acik-hava-konseri',
    'Boğaz manzarasında canlı müzik gecesi. Açılış 20:00.',
    'concert',
    750.00,
    500,
    5,
    jsonb_build_object(
      'city', 'İstanbul',
      'venue', 'KüçükÇiftlik Park',
      'age_limit', 18,
      'doors_open', '19:00',
      'category', 'concert'
    ),
    '[]'::jsonb,
    v_organizer_id,
    'published'
  ),
  (
    'Ankara Caz Gecesi',
    'ankara-caz-gecesi',
    'Yerel ve uluslararası caz sanatçılarıyla samimi bir akşam.',
    'concert',
    450.00,
    200,
    200,
    jsonb_build_object(
      'city', 'Ankara',
      'venue', 'CerModern Amfi',
      'age_limit', 16,
      'doors_open', '18:30',
      'category', 'concert'
    ),
    '[]'::jsonb,
    v_organizer_id,
    'published'
  ),
  (
    'Kapadokya Günübirlik Balon & Peri Bacaları Turu',
    'kapadokya-gunubirlik-tur',
    'Erken kalkış, balon izleme noktası, yürüyüş ve yerel lezzetler.',
    'tour',
    1890.00,
    40,
    40,
    jsonb_build_object(
      'city', 'Nevşehir',
      'duration_days', 1,
      'meeting_point', 'Göreme Merkez Otogar',
      'includes_accommodation', false,
      'category', 'tour',
      'difficulty', 'kolay'
    ),
    jsonb_build_array(
      jsonb_build_object(
        'day', 1,
        'title', 'Balon izleme & peri bacaları',
        'summary', 'Sabah balon alanı, öğlen Göreme açık hava müzesi, akşam dönüş.',
        'items', jsonb_build_array(
          '05:30 — Toplanma ve transfer',
          '06:15 — Balon izleme noktası',
          '10:00 — Göreme açık hava müzesi',
          '13:00 — Öğle yemeği (dahil)',
          '16:30 — Dönüş'
        )
      )
    ),
    v_organizer_id,
    'published'
  )
  ON CONFLICT (slug) DO UPDATE
  SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    remaining_capacity = EXCLUDED.remaining_capacity,
    meta_data = EXCLUDED.meta_data,
    itinerary = EXCLUDED.itinerary,
    status = 'published';

  RAISE NOTICE 'Seeded events for organizer %', v_organizer_id;
END $$;
