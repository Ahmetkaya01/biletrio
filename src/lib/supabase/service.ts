// path: src/lib/supabase/service.ts
import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client. NEVER import from a "use client" module.
 * `server-only` throws at build time if bundled into the client.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Missing Supabase service role configuration");
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
