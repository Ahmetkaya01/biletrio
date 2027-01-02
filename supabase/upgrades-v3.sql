-- Biletrio DB upgrade v3
-- Paste into Supabase SQL Editor after upgrades-v2.sql.
--
-- Adds an atomic cart checkout RPC. The old purchase_ticket_atomic function
-- remains for compatibility, but the app uses purchase_cart_atomic.

CREATE OR REPLACE FUNCTION public.purchase_cart_atomic(
  p_user_id uuid,
  p_items jsonb,
  p_idempotency_key uuid
)
RETURNS TABLE (
  booking_id uuid,
  ticket_codes text[],
  total_amount numeric,
  status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_booking_id uuid;
  v_existing_codes text[];
  v_existing_amount numeric;
  v_existing_payment payment_status;
  v_booking_id uuid;
  v_codes text[] := ARRAY[]::text[];
  v_total_amount numeric(12, 2) := 0;
  v_item record;
  v_event public.events%ROWTYPE;
  v_code text;
  v_i int;
BEGIN
  IF p_user_id IS NULL OR p_idempotency_key IS NULL THEN
    RAISE EXCEPTION 'VALIDATION: missing required parameters';
  END IF;

  IF p_items IS NULL
    OR jsonb_typeof(p_items) <> 'array'
    OR jsonb_array_length(p_items) < 1
    OR jsonb_array_length(p_items) > 10 THEN
    RAISE EXCEPTION 'VALIDATION: cart must contain 1 to 10 items';
  END IF;

  SELECT b.id, b.total_amount, b.payment_status
    INTO v_existing_booking_id, v_existing_amount, v_existing_payment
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
      v_existing_amount,
      v_existing_payment::text;
    RETURN;
  END IF;

  BEGIN
    INSERT INTO public.bookings (user_id, total_amount, payment_status, idempotency_key)
    VALUES (p_user_id, 0, 'paid', p_idempotency_key)
    RETURNING id INTO v_booking_id;
  EXCEPTION
    WHEN unique_violation THEN
      SELECT b.id, b.total_amount, b.payment_status
        INTO v_existing_booking_id, v_existing_amount, v_existing_payment
      FROM public.bookings b
      WHERE b.idempotency_key = p_idempotency_key
      FOR UPDATE;

      SELECT COALESCE(array_agg(t.ticket_code ORDER BY t.created_at NULLS LAST, t.id), ARRAY[]::text[])
        INTO v_existing_codes
      FROM public.tickets t
      WHERE t.booking_id = v_existing_booking_id;

      RETURN QUERY
      SELECT
        v_existing_booking_id,
        v_existing_codes,
        v_existing_amount,
        v_existing_payment::text;
      RETURN;
  END;

  FOR v_item IN
    SELECT item.event_id, sum(item.quantity)::int AS quantity
    FROM jsonb_to_recordset(p_items) AS item(event_id uuid, quantity int)
    GROUP BY item.event_id
    ORDER BY item.event_id
  LOOP
    IF v_item.event_id IS NULL OR v_item.quantity IS NULL OR v_item.quantity < 1 OR v_item.quantity > 20 THEN
      RAISE EXCEPTION 'VALIDATION: invalid cart item';
    END IF;

    SELECT *
      INTO v_event
    FROM public.events e
    WHERE e.id = v_item.event_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'VALIDATION: event not found';
    END IF;

    IF v_event.status <> 'published' THEN
      RAISE EXCEPTION 'VALIDATION: event is not published';
    END IF;

    IF v_event.remaining_capacity < v_item.quantity THEN
      RAISE EXCEPTION 'OUT_OF_STOCK: event=% remaining_capacity=% requested=%',
        v_item.event_id, v_event.remaining_capacity, v_item.quantity;
    END IF;

    v_total_amount := v_total_amount + (v_event.price * v_item.quantity);
  END LOOP;

  UPDATE public.bookings b
  SET total_amount = v_total_amount
  WHERE b.id = v_booking_id;

  FOR v_item IN
    SELECT item.event_id, sum(item.quantity)::int AS quantity
    FROM jsonb_to_recordset(p_items) AS item(event_id uuid, quantity int)
    GROUP BY item.event_id
    ORDER BY item.event_id
  LOOP
    UPDATE public.events e
    SET remaining_capacity = e.remaining_capacity - v_item.quantity
    WHERE e.id = v_item.event_id;

    FOR v_i IN 1..v_item.quantity LOOP
      v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
      INSERT INTO public.tickets (booking_id, event_id, user_id, ticket_code, status)
      VALUES (v_booking_id, v_item.event_id, p_user_id, v_code, 'valid');
      v_codes := array_append(v_codes, v_code);
    END LOOP;
  END LOOP;

  RETURN QUERY
  SELECT v_booking_id, v_codes, v_total_amount, 'paid'::text;
END;
$$;

REVOKE ALL ON FUNCTION public.purchase_cart_atomic(uuid, jsonb, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.purchase_cart_atomic(uuid, jsonb, uuid) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purchase_cart_atomic(uuid, jsonb, uuid) TO service_role;
