# Agent instructions

## Project

Biletrio is a Next.js 15 + React 19 + TypeScript app backed by Supabase
Auth/Postgres/RLS.

## Commands

- Install: `pnpm install`
- Run locally: `pnpm dev`
- Lint: `pnpm lint`
- Test: `pnpm test`
- Build: `pnpm build`
- Supabase connection check: `node scripts/check-supabase.mjs`

## Environment

Copy `.env.example` to `.env.local` for local work. Required Supabase values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Optional notification values:

- `RESEND_API_KEY`
- `NOTIFICATION_FROM_EMAIL`
- `NOTIFICATIONS_ENABLED`

Never commit real secrets. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only.

## Database

The canonical SQL lives in `supabase/schema.sql`, with follow-up changes in
`supabase/upgrades-v2.sql` and `supabase/upgrades-v3.sql`. Apply SQL through
Supabase SQL Editor or the linked Supabase tooling when available. Public
tables must keep RLS enabled.

## Deployment

This repo is designed for Vercel-style Next.js deployment. No deploy should be
triggered from an agent unless the user explicitly asks for it.

## Do not touch

- `.env*` files containing real values
- `node_modules/`, `.next/`, or other generated build output
- Production Supabase data unless the user explicitly requests it
