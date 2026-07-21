// path: src/lib/supabase.ts
/**
 * Public barrel for Supabase clients.
 * - Browser / Server (anon): safe for user-scoped RLS reads
 * - Service: server-only, used for purchase_ticket_atomic
 */
export { createClient as createBrowserClient } from "./supabase/browser";
export { createClient as createServerClient } from "./supabase/server";
export { createServiceClient } from "./supabase/service";
