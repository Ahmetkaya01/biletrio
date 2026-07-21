-- path: supabase/seed-tokat-tours.sql
-- Tokat günübirlik tur örnekleri (5 tur, 5 ayrı tarih).
-- Prerequisite: schema.sql + en az bir organizer profili.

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
      RAISE NOTICE 'No profiles found. Sign up once, then re-run this seed.';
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
    'Ballıca Mağarası Günübirlik Turu',
    'tokat-ballica-magarasi-turu',
    'Pazar ilçesindeki Ballıca Mağarası’nda damlataşlar, salonda rehberli gezi ve çevre yürüyüşü. Öğle yemeği dahil.',
    'tour',
    890.00,
    35,
    28,
    jsonb_build_object(
      'city', 'Tokat',
      'duration_days', 1,
      'meeting_point', 'Tokat Merkez Otogar — A Kapısı',
      'venue', 'Ballıca Mağarası, Pazar',
      'includes_accommodation', false,
      'category', 'tour',
      'difficulty', 'kolay',
      'date_label', '10 Ağustos 2026',
      'image_tone', 'teal'
    ),
    jsonb_build_array(
      jsonb_build_object(
        'day', 1,
        'title', 'Ballıca Mağarası keşfi',
        'summary', 'Tokat merkezden transfer, mağara içi rehberli tur, Pazar’da yerel lezzet molası.',
        'items', jsonb_build_array(
          '08:00 — Tokat Otogar toplanma',
          '09:15 — Ballıca Mağarası giriş ve rehberli gezi',
          '12:30 — Öğle yemeği (dahil)',
          '14:00 — Pazar çarşı / fotoğraf molası',
          '16:30 — Tokat merkeze dönüş'
        )
      )
    ),
    v_organizer_id,
    'published'
  ),
  (
    'Niksar Kalesi & Çamiçi Yaylası Turu',
    'tokat-niksar-camici-turu',
    'Niksar’ın tarihi kalesi, çınaraltı çarşısı ve Çamiçi Yaylası’nda doğa molası. Serin yayla havası ve manzara.',
    'tour',
    980.00,
    30,
    30,
    jsonb_build_object(
      'city', 'Tokat',
      'duration_days', 1,
      'meeting_point', 'Tokat Meydan Belediye Önü',
      'venue', 'Niksar & Çamiçi Yaylası',
      'includes_accommodation', false,
      'category', 'tour',
      'difficulty', 'orta',
      'date_label', '17 Ağustos 2026',
      'image_tone', 'sky'
    ),
    jsonb_build_array(
      jsonb_build_object(
        'day', 1,
        'title', 'Niksar tarihi & yayla',
        'summary', 'Kale ve çarşı gezisi, öğleden sonra Çamiçi Yaylası yürüyüşü.',
        'items', jsonb_build_array(
          '07:30 — Meydan toplanma',
          '09:00 — Niksar Kalesi ve tarihi çarşı',
          '12:00 — Öğle yemeği (Niksar)',
          '14:00 — Çamiçi Yaylası doğa yürüyüşü',
          '17:30 — Dönüş'
        )
      )
    ),
    v_organizer_id,
    'published'
  ),
  (
    'Zile Kalesi & Tarihi Kent Turu',
    'tokat-zile-kalesi-turu',
    'Zile Kalesi, Roma döneminden izler, Zile çarşısı ve yöresel lezzetler. Günübirlik kültür turu.',
    'tour',
    750.00,
    40,
    33,
    jsonb_build_object(
      'city', 'Tokat',
      'duration_days', 1,
      'meeting_point', 'Tokat Merkez — Gazi Osman Paşa Anıtı',
      'venue', 'Zile',
      'includes_accommodation', false,
      'category', 'tour',
      'difficulty', 'kolay',
      'date_label', '24 Ağustos 2026',
      'image_tone', 'amber'
    ),
    jsonb_build_array(
      jsonb_build_object(
        'day', 1,
        'title', 'Zile keşfi',
        'summary', 'Kale tırmanışı, müze ve çarşı gezisi, öğle molası.',
        'items', jsonb_build_array(
          '08:30 — Anıt önü toplanma',
          '09:45 — Zile Kalesi',
          '11:30 — Tarihi çarşı ve müze',
          '13:00 — Öğle yemeği (dahil)',
          '15:30 — Tokat’a dönüş'
        )
      )
    ),
    v_organizer_id,
    'published'
  ),
  (
    'Tokat Merkez Kültür Turu',
    'tokat-merkez-kultur-turu',
    'Tokat Kalesi, Gök Medrese, Latifoğlu Konağı, Bedesten ve tarihi hanlar. Şehri rehberle bir günde dolaşın.',
    'tour',
    620.00,
    45,
    41,
    jsonb_build_object(
      'city', 'Tokat',
      'duration_days', 1,
      'meeting_point', 'Tokat Saat Kulesi Önü',
      'venue', 'Tokat Merkez',
      'includes_accommodation', false,
      'category', 'tour',
      'difficulty', 'kolay',
      'date_label', '31 Ağustos 2026',
      'image_tone', 'violet'
    ),
    jsonb_build_array(
      jsonb_build_object(
        'day', 1,
        'title', 'Tarihi Tokat yürüyüşü',
        'summary', 'Kale manzarası, medrese ve konak ziyaretleri, bedesten çarşısı.',
        'items', jsonb_build_array(
          '09:00 — Saat Kulesi toplanma',
          '09:30 — Tokat Kalesi',
          '11:00 — Gök Medrese & Latifoğlu Konağı',
          '13:00 — Öğle yemeği (Tokat kebabı — dahil)',
          '14:30 — Bedesten ve tarihi hanlar',
          '16:00 — Tur bitişi'
        )
      )
    ),
    v_organizer_id,
    'published'
  ),
  (
    'Kaz Gölü Doğa & Kuş Gözlemi Turu',
    'tokat-kaz-golu-turu',
    'Kaz Gölü çevresinde doğa yürüyüşü, kuş gözlemi ve piknik. Sabah erken çıkış, akşamüstü dönüş.',
    'tour',
    840.00,
    25,
    25,
    jsonb_build_object(
      'city', 'Tokat',
      'duration_days', 1,
      'meeting_point', 'Tokat Üniversite Kavşağı — Tur otobüsü',
      'venue', 'Kaz Gölü',
      'includes_accommodation', false,
      'category', 'tour',
      'difficulty', 'orta',
      'date_label', '7 Eylül 2026',
      'image_tone', 'slate'
    ),
    jsonb_build_array(
      jsonb_build_object(
        'day', 1,
        'title', 'Göl & doğa',
        'summary', 'Rehber eşliğinde kuş gözlemi, kısa yürüyüş parkuru, açık hava öğle molası.',
        'items', jsonb_build_array(
          '06:30 — Kavşak toplanma',
          '07:45 — Kaz Gölü kuş gözlem noktası',
          '10:30 — Doğa yürüyüşü',
          '12:30 — Piknik öğle (dahil)',
          '15:00 — Serbest zaman / fotoğraf',
          '17:00 — Dönüş'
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
    total_capacity = EXCLUDED.total_capacity,
    remaining_capacity = EXCLUDED.remaining_capacity,
    meta_data = EXCLUDED.meta_data,
    itinerary = EXCLUDED.itinerary,
    status = 'published';

  RAISE NOTICE 'Seeded 5 Tokat tours for organizer %', v_organizer_id;
END $$;
