-- Grant organizer panel access
-- Paste into Supabase SQL Editor → Run

UPDATE public.profiles
SET role = 'organizer'
WHERE email = 'ahmetkaya.contact@gmail.com';

-- Verify:
SELECT id, email, role, created_at
FROM public.profiles
WHERE email = 'ahmetkaya.contact@gmail.com';
