# Biletrio agent guide

## Project

- Next.js 15 App Router + React 19 + TypeScript.
- Supabase backs auth, events, bookings, tickets, and RPCs.
- Package manager: `pnpm`.

## Setup and run

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Required env for real auth/checkout:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Optional email env:

- `RESEND_API_KEY`
- `NOTIFICATION_FROM_EMAIL`
- `NOTIFICATIONS_ENABLED`

## Validation

- Lint: `pnpm lint`
- Build: `pnpm build`
- Supabase connection check: `node scripts/check-supabase.mjs`

## Database

- Fresh database: run `supabase/schema.sql`, then upgrade files in order.
- Existing database: apply only the newer `supabase/upgrades-*.sql` files that have not been applied.

## Do not touch

- Do not commit `.env*`, Supabase secrets, Resend keys, or service role keys.
- Do not expose `SUPABASE_SERVICE_ROLE_KEY` outside server-only modules.
