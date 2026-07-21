-- path: supabase/seed-concerts.sql
-- Demo konser kataloğunu Supabase'e yazar (ON CONFLICT slug).
-- Prerequisite: schema.sql + en az bir profil (organizer yapılır).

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
    SELECT id INTO v_organizer_id FROM public.profiles ORDER BY created_at LIMIT 1;
    IF v_organizer_id IS NULL THEN
      RAISE NOTICE 'No profiles found. Sign up once, then re-run.';
      RETURN;
    END IF;
    UPDATE public.profiles SET role = 'organizer' WHERE id = v_organizer_id;
  END IF;

  INSERT INTO public.events (
    title, slug, description, type, price,
    total_capacity, remaining_capacity, meta_data, itinerary,
    organizer_id, status
  )
  VALUES
  (
    'Meltem Açık Hava Konseri', 'meltem-acik-hava-konseri',
    'Boğaz manzarasında canlı müzik gecesi. Açılış 20:00.',
    'concert', 750, 500, 5,
    jsonb_build_object('city','İstanbul','venue','KüçükÇiftlik Park','age_limit',18,'doors_open','19:00','category','concert','date_label','15 Ağustos 2026','image_tone','rose'),
    '[]'::jsonb, v_organizer_id, 'published'
  ),
  (
    'Gökhan Türkmen Konseri', 'gokhan-turkmen-istanbul',
    'Harbiye’de unutulmaz bir gece.',
    'concert', 1100, 3000, 840,
    jsonb_build_object('city','İstanbul','venue','Harbiye Cemil Topuzlu Açıkhava','age_limit',16,'category','concert','date_label','12 Ağustos 2026','image_tone','indigo'),
    '[]'::jsonb, v_organizer_id, 'published'
  ),
  (
    'Ankara Caz Gecesi', 'ankara-caz-gecesi',
    'Yerel ve uluslararası caz sanatçılarıyla samimi bir akşam.',
    'concert', 450, 200, 200,
    jsonb_build_object('city','Ankara','venue','CerModern Amfi','age_limit',16,'doors_open','18:30','category','concert','date_label','20 Ağustos 2026','image_tone','violet'),
    '[]'::jsonb, v_organizer_id, 'published'
  ),
  (
    'Tokat Kalesi Akşam Konseri', 'tokat-kalesi-konser',
    'Tarihi kale manzarasında akustik gece.',
    'concert', 650, 800, 420,
    jsonb_build_object('city','Tokat','venue','Tokat Kalesi Açıkhava','age_limit',12,'category','concert','date_label','30 Ağustos 2026','image_tone','amber'),
    '[]'::jsonb, v_organizer_id, 'published'
  ),
  (
    'Sivas Kongre Meydanı Festivali', 'sivas-kongre-festivali',
    'Yerel sanatçılar ve halk oyunları gecesi.',
    'concert', 480, 2000, 950,
    jsonb_build_object('city','Sivas','venue','Kongre Meydanı','age_limit',7,'category','concert','date_label','5 Eylül 2026','image_tone','teal'),
    '[]'::jsonb, v_organizer_id, 'published'
  ),
  (
    'Amasya Yeşilırmak Sahil Konseri', 'amasya-yesilirmak-konser',
    'Yeşilırmak kenarında açık hava konseri.',
    'concert', 720, 1500, 610,
    jsonb_build_object('city','Amasya','venue','Yeşilırmak Sahil Sahnesi','age_limit',12,'category','concert','date_label','18 Ağustos 2026','image_tone','sky'),
    '[]'::jsonb, v_organizer_id, 'published'
  )
  ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    meta_data = EXCLUDED.meta_data,
    status = 'published';

  RAISE NOTICE 'Seeded concerts for organizer %', v_organizer_id;
END $$;
