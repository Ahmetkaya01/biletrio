# Agent Notes

- Package manager: pnpm.
- Common commands: `pnpm install`, `pnpm lint`, `pnpm build`.
- Local env: copy `.env.example` to `.env.local` and set Supabase/Resend values before running auth, checkout, or notification flows.
- Supabase schema changes live under `supabase/`; update `schema.sql` for fresh installs and add an `upgrades-*.sql` file for existing projects.
- Do not expose `SUPABASE_SERVICE_ROLE_KEY` to client code. Service-role access must stay server-only.
