-- path: supabase/upgrades-v3-security.sql
-- Biletrio v3 security: never derive authorization roles from user metadata.
-- Paste into Supabase SQL Editor AFTER schema.sql and upgrades-v2.sql.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- raw_user_meta_data is user-controlled; keep roles server-assigned only.
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
