-- Biletrio v3: atomic multi-item checkout
-- Paste into Supabase SQL Editor AFTER upgrades-v2.sql

-- =============================================================================
-- RPC: purchase_cart_atomic
-- Creates one booking for the whole cart and avoids partial ticket writes.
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

REVOKE ALL ON FUNCTION public.purchase_cart_atomic(jsonb, uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.purchase_cart_atomic(jsonb, uuid, uuid) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purchase_cart_atomic(jsonb, uuid, uuid) TO service_role;
