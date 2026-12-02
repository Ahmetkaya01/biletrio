-- path: supabase/schema.sql
-- Biletrio.com — production-ready schema (paste into Supabase SQL Editor)
-- Idempotency + row-lock stock + RLS policies

-- =============================================================================
-- ENUMS
-- =============================================================================
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('customer', 'organizer', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE event_type AS ENUM ('concert', 'tour');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE ticket_status AS ENUM ('valid', 'used', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =============================================================================
-- TABLES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  role user_role NOT NULL DEFAULT 'customer',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  type event_type NOT NULL,
  price numeric(12, 2) NOT NULL CHECK (price >= 0),
  total_capacity int NOT NULL CHECK (total_capacity >= 0),
  remaining_capacity int NOT NULL CHECK (remaining_capacity >= 0),
  meta_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  itinerary jsonb NOT NULL DEFAULT '[]'::jsonb,
  organizer_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'published'
    CHECK (status IN ('draft', 'published', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT events_capacity_lte_total
    CHECK (remaining_capacity <= total_capacity)
);

CREATE INDEX IF NOT EXISTS events_organizer_id_idx ON public.events (organizer_id);
CREATE INDEX IF NOT EXISTS events_type_idx ON public.events (type);
CREATE INDEX IF NOT EXISTS events_status_idx ON public.events (status);
CREATE INDEX IF NOT EXISTS events_meta_city_idx
  ON public.events ((meta_data->>'city'));

CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  total_amount numeric(12, 2) NOT NULL CHECK (total_amount >= 0),
  payment_status payment_status NOT NULL DEFAULT 'pending',
  idempotency_key uuid NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bookings_user_id_idx ON public.bookings (user_id);
CREATE INDEX IF NOT EXISTS bookings_payment_status_idx ON public.bookings (payment_status);

CREATE TABLE IF NOT EXISTS public.tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings (id) ON DELETE CASCADE,
  event_id uuid NOT NULL REFERENCES public.events (id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  ticket_code text NOT NULL UNIQUE,
  status ticket_status NOT NULL DEFAULT 'valid',
  scanned_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tickets_booking_id_idx ON public.tickets (booking_id);
CREATE INDEX IF NOT EXISTS tickets_event_id_idx ON public.tickets (event_id);
CREATE INDEX IF NOT EXISTS tickets_user_id_idx ON public.tickets (user_id);

-- =============================================================================
-- AUTH -> PROFILE TRIGGER
-- =============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'customer')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- ATOMIC PURCHASE RPC
-- Guarantees: idempotency (unique key) + no overselling (FOR UPDATE + CHECK)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.purchase_ticket_atomic(
  p_event_id uuid,
  p_user_id uuid,
  p_quantity int,
  p_idempotency_key uuid
)
RETURNS TABLE (
  booking_id uuid,
  ticket_codes text[],
  status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_booking_id uuid;
  v_existing_codes text[];
  v_existing_payment payment_status;
  v_event public.events%ROWTYPE;
  v_booking_id uuid;
  v_codes text[] := ARRAY[]::text[];
  v_code text;
  v_i int;
BEGIN
  IF p_quantity IS NULL OR p_quantity < 1 THEN
    RAISE EXCEPTION 'VALIDATION: quantity must be >= 1';
  END IF;

  IF p_event_id IS NULL OR p_user_id IS NULL OR p_idempotency_key IS NULL THEN
    RAISE EXCEPTION 'VALIDATION: missing required parameters';
  END IF;

  -- 1) Idempotency: same key => return existing booking (no new writes)
  SELECT b.id, b.payment_status
    INTO v_existing_booking_id, v_existing_payment
  FROM public.bookings b
  WHERE b.idempotency_key = p_idempotency_key
  FOR UPDATE;

  IF v_existing_booking_id IS NOT NULL THEN
    SELECT COALESCE(array_agg(t.ticket_code ORDER BY t.created_at NULLS LAST, t.id), ARRAY[]::text[])
      INTO v_existing_codes
    FROM public.tickets t
    WHERE t.booking_id = v_existing_booking_id;

    RETURN QUERY
    SELECT
      v_existing_booking_id,
      v_existing_codes,
      v_existing_payment::text;
    RETURN;
  END IF;

  -- 2) Lock event row; prevent concurrent oversell
  SELECT *
    INTO v_event
  FROM public.events e
  WHERE e.id = p_event_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'VALIDATION: event not found';
  END IF;

  IF v_event.status <> 'published' THEN
    RAISE EXCEPTION 'VALIDATION: event is not published';
  END IF;

  IF v_event.remaining_capacity < p_quantity THEN
    RAISE EXCEPTION 'OUT_OF_STOCK: remaining_capacity=% requested=%',
      v_event.remaining_capacity, p_quantity;
  END IF;

  UPDATE public.events e
  SET remaining_capacity = e.remaining_capacity - p_quantity
  WHERE e.id = p_event_id;

    BEGIN
    INSERT INTO public.bookings (user_id, total_amount, payment_status, idempotency_key)
    VALUES (
      p_user_id,
      v_event.price * p_quantity,
      'paid',
      p_idempotency_key
    )
    RETURNING id INTO v_booking_id;
  EXCEPTION
    WHEN unique_violation THEN
      -- Concurrent duplicate key: restore capacity and return existing booking
      UPDATE public.events e
      SET remaining_capacity = e.remaining_capacity + p_quantity
      WHERE e.id = p_event_id;

      SELECT b.id, b.payment_status
        INTO v_existing_booking_id, v_existing_payment
      FROM public.bookings b
      WHERE b.idempotency_key = p_idempotency_key;

      SELECT COALESCE(array_agg(t.ticket_code ORDER BY t.created_at, t.id), ARRAY[]::text[])
        INTO v_existing_codes
      FROM public.tickets t
      WHERE t.booking_id = v_existing_booking_id;

      RETURN QUERY
      SELECT
        v_existing_booking_id,
        v_existing_codes,
        v_existing_payment::text;
      RETURN;
  END;

  FOR v_i IN 1..p_quantity LOOP
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
    INSERT INTO public.tickets (booking_id, event_id, user_id, ticket_code, status)
    VALUES (v_booking_id, p_event_id, p_user_id, v_code, 'valid');
    v_codes := array_append(v_codes, v_code);
  END LOOP;

  RETURN QUERY
  SELECT v_booking_id, v_codes, 'paid'::text;
END;
$$;

-- =============================================================================
-- ATOMIC CART PURCHASE RPC
-- Guarantees: one booking for the whole cart and no partial writes on failure.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.purchase_cart_atomic(
  p_items jsonb,
  p_user_id uuid,
  p_idempotency_key uuid
)
RETURNS TABLE (
  booking_id uuid,
  ticket_codes text[],
  status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_booking_id uuid;
  v_existing_codes text[];
  v_existing_payment payment_status;
  v_item_count int;
  v_event public.events%ROWTYPE;
  v_event_id uuid;
  v_quantity int;
  v_booking_id uuid;
  v_total numeric(12, 2) := 0;
  v_codes text[] := ARRAY[]::text[];
  v_code text;
  v_i int;
BEGIN
  IF p_user_id IS NULL OR p_idempotency_key IS NULL THEN
    RAISE EXCEPTION 'VALIDATION: missing required parameters';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' THEN
    RAISE EXCEPTION 'VALIDATION: items must be an array';
  END IF;

  v_item_count := jsonb_array_length(p_items);
  IF v_item_count < 1 OR v_item_count > 10 THEN
    RAISE EXCEPTION 'VALIDATION: cart must contain 1..10 items';
  END IF;

  -- Idempotency: same cart key returns the existing booking without new writes.
  SELECT b.id, b.payment_status
    INTO v_existing_booking_id, v_existing_payment
  FROM public.bookings b
  WHERE b.idempotency_key = p_idempotency_key
  FOR UPDATE;

  IF v_existing_booking_id IS NOT NULL THEN
    SELECT COALESCE(array_agg(t.ticket_code ORDER BY t.created_at NULLS LAST, t.id), ARRAY[]::text[])
      INTO v_existing_codes
    FROM public.tickets t
    WHERE t.booking_id = v_existing_booking_id;

    RETURN QUERY
    SELECT
      v_existing_booking_id,
      v_existing_codes,
      v_existing_payment::text;
    RETURN;
  END IF;

  -- Validate and lock every event before any write so failures roll back cleanly.
  FOR v_event_id, v_quantity IN
    SELECT
      (item->>'eventId')::uuid AS event_id,
      SUM((item->>'quantity')::int)::int AS quantity
    FROM jsonb_array_elements(p_items) AS item
    GROUP BY 1
    ORDER BY 1
  LOOP
    IF v_event_id IS NULL OR v_quantity IS NULL OR v_quantity < 1 OR v_quantity > 20 THEN
      RAISE EXCEPTION 'VALIDATION: invalid cart item';
    END IF;

    SELECT *
      INTO v_event
    FROM public.events e
    WHERE e.id = v_event_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'VALIDATION: event not found';
    END IF;

    IF v_event.status <> 'published' THEN
      RAISE EXCEPTION 'VALIDATION: event is not published';
    END IF;

    IF v_event.remaining_capacity < v_quantity THEN
      RAISE EXCEPTION 'OUT_OF_STOCK: remaining_capacity=% requested=%',
        v_event.remaining_capacity, v_quantity;
    END IF;

    v_total := v_total + (v_event.price * v_quantity);
  END LOOP;

  BEGIN
    INSERT INTO public.bookings (user_id, total_amount, payment_status, idempotency_key)
    VALUES (
      p_user_id,
      v_total,
      'paid',
      p_idempotency_key
    )
    RETURNING id INTO v_booking_id;
  EXCEPTION
    WHEN unique_violation THEN
      SELECT b.id, b.payment_status
        INTO v_existing_booking_id, v_existing_payment
      FROM public.bookings b
      WHERE b.idempotency_key = p_idempotency_key;

      SELECT COALESCE(array_agg(t.ticket_code ORDER BY t.created_at NULLS LAST, t.id), ARRAY[]::text[])
        INTO v_existing_codes
      FROM public.tickets t
      WHERE t.booking_id = v_existing_booking_id;

      RETURN QUERY
      SELECT
        v_existing_booking_id,
        v_existing_codes,
        v_existing_payment::text;
      RETURN;
  END;

  FOR v_event_id, v_quantity IN
    SELECT
      (item->>'eventId')::uuid AS event_id,
      SUM((item->>'quantity')::int)::int AS quantity
    FROM jsonb_array_elements(p_items) AS item
    GROUP BY 1
    ORDER BY 1
  LOOP
    UPDATE public.events e
    SET remaining_capacity = e.remaining_capacity - v_quantity
    WHERE e.id = v_event_id;

    FOR v_i IN 1..v_quantity LOOP
      v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
      INSERT INTO public.tickets (booking_id, event_id, user_id, ticket_code, status)
      VALUES (v_booking_id, v_event_id, p_user_id, v_code, 'valid');
      v_codes := array_append(v_codes, v_code);
    END LOOP;
  END LOOP;

  RETURN QUERY
  SELECT v_booking_id, v_codes, 'paid'::text;
END;
$$;

-- =============================================================================
-- RLS
-- =============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;

-- profiles ------------------------------------------------------------------
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- events --------------------------------------------------------------------
DROP POLICY IF EXISTS events_select_published ON public.events;
CREATE POLICY events_select_published
  ON public.events FOR SELECT
  TO anon, authenticated
  USING (
    status = 'published'
    OR organizer_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

DROP POLICY IF EXISTS events_insert_organizer ON public.events;
CREATE POLICY events_insert_organizer
  ON public.events FOR INSERT
  TO authenticated
  WITH CHECK (
    organizer_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role IN ('organizer', 'admin')
    )
  );

DROP POLICY IF EXISTS events_update_organizer ON public.events;
CREATE POLICY events_update_organizer
  ON public.events FOR UPDATE
  TO authenticated
  USING (
    organizer_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  )
  WITH CHECK (
    organizer_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

DROP POLICY IF EXISTS events_delete_organizer ON public.events;
CREATE POLICY events_delete_organizer
  ON public.events FOR DELETE
  TO authenticated
  USING (
    organizer_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- bookings ------------------------------------------------------------------
DROP POLICY IF EXISTS bookings_select_own ON public.bookings;
CREATE POLICY bookings_select_own
  ON public.bookings FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- No INSERT/UPDATE/DELETE for authenticated clients — only service_role / RPC

-- tickets -------------------------------------------------------------------
DROP POLICY IF EXISTS tickets_select_own ON public.tickets;
CREATE POLICY tickets_select_own
  ON public.tickets FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- No INSERT/UPDATE/DELETE for authenticated clients — only service_role / RPC

-- =============================================================================
-- GRANTS
-- =============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (email, full_name) ON public.profiles TO authenticated;

GRANT SELECT ON public.events TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.events TO authenticated;

GRANT SELECT ON public.bookings TO authenticated;
GRANT SELECT ON public.tickets TO authenticated;

-- Service role bypasses RLS; grant full for explicit clarity
GRANT ALL ON public.profiles TO service_role;
GRANT ALL ON public.events TO service_role;
GRANT ALL ON public.bookings TO service_role;
GRANT ALL ON public.tickets TO service_role;

-- RPC: only service_role (server-only payment path)
REVOKE ALL ON FUNCTION public.purchase_ticket_atomic(uuid, uuid, int, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.purchase_ticket_atomic(uuid, uuid, int, uuid) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purchase_ticket_atomic(uuid, uuid, int, uuid) TO service_role;

REVOKE ALL ON FUNCTION public.purchase_cart_atomic(jsonb, uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.purchase_cart_atomic(jsonb, uuid, uuid) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purchase_cart_atomic(jsonb, uuid, uuid) TO service_role;
