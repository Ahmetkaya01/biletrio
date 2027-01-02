# Biletrio agent notes

- Stack: Next.js 15 App Router, React 19, TypeScript strict, Supabase, Zustand, Tailwind.
- Package manager: pnpm. Use `pnpm install`, `pnpm lint`, and `pnpm build`.
- Supabase SQL lives under `supabase/`. `schema.sql` is the base install; `upgrades-v*.sql` files are for existing projects.
- Keep `SUPABASE_SERVICE_ROLE_KEY` server-only. Do not import `src/lib/supabase/service.ts` from client modules.
- Do not commit `.env*`, credentials, or ad account secrets.
