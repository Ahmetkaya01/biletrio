-- path: supabase/upgrades-v2.sql
-- Biletrio v2: QR validation + atomic cancel/refund + stock recovery
-- Paste into Supabase SQL Editor AFTER schema.sql

-- =============================================================================
-- ENUM: payment_status += refunded
-- =============================================================================
DO $$ BEGIN
  ALTER TYPE payment_status ADD VALUE IF NOT EXISTS 'refunded';
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- =============================================================================
-- Auth profile trigger hardening
-- =============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- =============================================================================
-- RPC: validate_and_use_ticket
-- Organizer/admin scans ticket at door. Locks row, marks used once.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.validate_and_use_ticket(
  p_ticket_code text
)
RETURNS TABLE (
  ticket_id uuid,
  ticket_code text,
  event_title text,
  holder_email text,
  status text,
  scanned_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_ticket public.tickets%ROWTYPE;
  v_event public.events%ROWTYPE;
  v_role user_role;
  v_holder_email text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED: authentication required';
  END IF;

  IF p_ticket_code IS NULL OR length(trim(p_ticket_code)) < 4 THEN
    RAISE EXCEPTION 'VALIDATION: invalid ticket_code';
  END IF;

  SELECT *
    INTO v_ticket
  FROM public.tickets t
  WHERE t.ticket_code = upper(trim(p_ticket_code))
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'NOT_FOUND: ticket does not exist';
  END IF;

  SELECT *
    INTO v_event
  FROM public.events e
  WHERE e.id = v_ticket.event_id
  FOR UPDATE;

  SELECT p.role INTO v_role
  FROM public.profiles p
  WHERE p.id = v_uid;

  IF v_event.organizer_id <> v_uid AND COALESCE(v_role, 'customer') <> 'admin' THEN
    RAISE EXCEPTION 'UNAUTHORIZED: not event organizer';
  END IF;

  IF v_ticket.status = 'used' THEN
    RAISE EXCEPTION 'ALREADY_USED: ticket already scanned at %', v_ticket.scanned_at;
  END IF;

  IF v_ticket.status = 'cancelled' THEN
    RAISE EXCEPTION 'CANCELLED: ticket is cancelled';
  END IF;

  IF v_ticket.status <> 'valid' THEN
    RAISE EXCEPTION 'VALIDATION: ticket status not valid';
  END IF;

  UPDATE public.tickets t
  SET
    status = 'used',
    scanned_at = now()
  WHERE t.id = v_ticket.id
  RETURNING * INTO v_ticket;

  SELECT pr.email INTO v_holder_email
  FROM public.profiles pr
  WHERE pr.id = v_ticket.user_id;

  RETURN QUERY
  SELECT
    v_ticket.id,
    v_ticket.ticket_code,
    v_event.title,
    COALESCE(v_holder_email, ''),
    v_ticket.status::text,
    v_ticket.scanned_at;
END;
$$;

-- =============================================================================
-- RPC: cancel_booking_atomic
-- Owner or organizer/admin cancels; tickets cancelled; capacity restored.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.cancel_booking_atomic(
  p_booking_id uuid
)
RETURNS TABLE (
  booking_id uuid,
  payment_status text,
  restored_tickets int,
  refund_amount numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_booking public.bookings%ROWTYPE;
  v_role user_role;
  v_is_owner boolean;
  v_is_organizer boolean;
  v_event_id uuid;
  v_restore int;
  v_total_restored int := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED: authentication required';
  END IF;

  IF p_booking_id IS NULL THEN
    RAISE EXCEPTION 'VALIDATION: booking_id required';
  END IF;

  SELECT *
    INTO v_booking
  FROM public.bookings b
  WHERE b.id = p_booking_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'NOT_FOUND: booking does not exist';
  END IF;

  SELECT p.role INTO v_role
  FROM public.profiles p
  WHERE p.id = v_uid;

  v_is_owner := (v_booking.user_id = v_uid);

  SELECT EXISTS (
    SELECT 1
    FROM public.tickets t
    JOIN public.events e ON e.id = t.event_id
    WHERE t.booking_id = v_booking.id
      AND (e.organizer_id = v_uid OR COALESCE(v_role, 'customer') = 'admin')
  ) INTO v_is_organizer;

  IF NOT v_is_owner AND NOT v_is_organizer THEN
    RAISE EXCEPTION 'UNAUTHORIZED: not booking owner or organizer';
  END IF;

  -- Idempotent: already cancelled/refunded/failed
  IF v_booking.payment_status IN ('refunded', 'failed') THEN
    SELECT COUNT(*)::int INTO v_total_restored
    FROM public.tickets t
    WHERE t.booking_id = v_booking.id AND t.status = 'cancelled';

    RETURN QUERY
    SELECT
      v_booking.id,
      v_booking.payment_status::text,
      v_total_restored,
      v_booking.total_amount;
    RETURN;
  END IF;

  IF v_booking.payment_status <> 'paid' THEN
    RAISE EXCEPTION 'VALIDATION: only paid bookings can be refunded';
  END IF;

  -- Restore capacity per event (FOR UPDATE), only non-cancelled tickets
  FOR v_event_id, v_restore IN
    SELECT t.event_id, COUNT(*)::int
    FROM public.tickets t
    WHERE t.booking_id = v_booking.id
      AND t.status <> 'cancelled'
    GROUP BY t.event_id
  LOOP
    PERFORM 1
    FROM public.events e
    WHERE e.id = v_event_id
    FOR UPDATE;

    UPDATE public.events e
    SET remaining_capacity = LEAST(
      e.total_capacity,
      e.remaining_capacity + v_restore
    )
    WHERE e.id = v_event_id;

    v_total_restored := v_total_restored + v_restore;
  END LOOP;

  UPDATE public.tickets t
  SET status = 'cancelled'
  WHERE t.booking_id = v_booking.id
    AND t.status <> 'cancelled';

  UPDATE public.bookings b
  SET payment_status = 'refunded'
  WHERE b.id = v_booking.id
  RETURNING * INTO v_booking;

  RETURN QUERY
  SELECT
    v_booking.id,
    v_booking.payment_status::text,
    v_total_restored,
    v_booking.total_amount;
END;
$$;

-- =============================================================================
-- GRANTS
-- =============================================================================

REVOKE ALL ON FUNCTION public.validate_and_use_ticket(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.validate_and_use_ticket(text) FROM anon;
GRANT EXECUTE ON FUNCTION public.validate_and_use_ticket(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.validate_and_use_ticket(text) TO service_role;

REVOKE ALL ON FUNCTION public.cancel_booking_atomic(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.cancel_booking_atomic(uuid) FROM anon;
GRANT EXECUTE ON FUNCTION public.cancel_booking_atomic(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_booking_atomic(uuid) TO service_role;
