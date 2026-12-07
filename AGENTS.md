# Agent notes

- Work from this repository root; do not edit generated dependency folders.
- Package manager: `pnpm`.
- Common checks: `pnpm test`, `pnpm lint`, `pnpm build`.
- Local env comes from `.env.local` copied from `.env.example`; never commit real Supabase service-role or Resend keys.
- Supabase schema changes live under `supabase/`. Update `schema.sql` for fresh installs and add/mention an upgrade SQL file for existing projects.
- Do not edit `pnpm-lock.yaml` unless dependencies actually change.
