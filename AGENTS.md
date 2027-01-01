# Biletrio

Next.js 15 + Supabase ticketing MVP.

## Commands

- `pnpm install` — install dependencies.
- `pnpm lint` — lint the project.
- `pnpm build` — production build.

## Supabase

- Apply `supabase/schema.sql` first, then `supabase/upgrades-v2.sql`.
- If `schema.sql` was applied before the role-escalation fix, also run `supabase/fix-profile-role-escalation.sql`.
- Do not commit `.env.local`, Supabase keys, Resend keys, or service-role credentials.
- Organizer/admin roles are manual approvals only; never derive roles from user-submitted metadata.
