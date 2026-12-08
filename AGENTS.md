# Repository Guidelines

- Work from this repository root; do not edit files outside this project.
- Use `pnpm` for package management. Common checks: `pnpm lint` and `pnpm build`.
- Keep secrets out of git. Real `.env.local` values, Supabase keys, and Resend keys must stay local or in the hosting provider.
- Supabase schema changes live under `supabase/`. Update `schema.sql` for fresh installs and add an upgrade SQL file for existing projects.
- Avoid broad refactors in bug-fix changes; keep fixes focused and validate the affected path.
