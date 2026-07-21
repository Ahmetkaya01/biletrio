// path: src/lib/supabase-errors.ts

/** Schema not applied yet / table missing — expected until SQL is run. */
export function isMissingSchemaError(message: string | undefined | null): boolean {
  if (!message) return false;
  const m = message.toLowerCase();
  return (
    m.includes("schema cache") ||
    m.includes("does not exist") ||
    m.includes("could not find the table") ||
    m.includes("relation") && m.includes("does not exist")
  );
}

/** Log without triggering Next.js red "Console Error" overlay for expected fallbacks. */
export function logSupabaseFallback(scope: string, message?: string | null): void {
  if (isMissingSchemaError(message)) {
    // Soft: schema.sql not applied yet — app uses demo catalog
    console.info(
      `[${scope}] Demo katalog kullanılıyor (Supabase tabloları yok). SQL Editor’de schema.sql + upgrades-v2.sql çalıştırın.`,
    );
    return;
  }
  console.info(`[${scope}] supabase fallback:`, message ?? "unknown");
}
