/**
 * Tests Supabase connectivity using .env.local (Next.js vars).
 * Usage: node scripts/check-supabase.mjs
 */
import { readFileSync } from "fs";
import { resolve } from "path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  const text = readFileSync(path, "utf8");
  const env = {};
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

function isPlaceholder(url, anon) {
  if (!url || !anon) return true;
  if (url.includes("example.supabase.co")) return true;
  if (url.includes("your-project-ref") || url.includes("YOUR_PROJECT_REF"))
    return true;
  if (anon === "your-anon-key" || anon.includes(".example")) return true;
  return false;
}

const env = loadEnvLocal();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (isPlaceholder(url, anon)) {
  console.error(
    "❌ .env.local still has placeholder values (example.supabase.co / your-anon-key).",
  );
  console.error(
    "   Supabase Dashboard → Project Settings → API → Project URL + anon public key.",
  );
  console.error(
    "   Also add SUPABASE_SERVICE_ROLE_KEY (secret) for checkout.",
  );
  process.exit(1);
}

const supabase = createClient(url, anon);

const { data, error, count } = await supabase
  .from("events")
  .select("id, title, slug", { count: "exact" })
  .eq("status", "published")
  .range(0, 9);

if (error) {
  console.error("❌ Supabase query failed:", error.message);
  if (error.message.includes("relation") || error.code === "42P01") {
    console.error("   Run supabase/schema.sql in the SQL Editor first.");
  }
  process.exit(1);
}

console.log("✅ Connected to", url);
console.log(`   Published events (first page): ${data?.length ?? 0}, total: ${count ?? "?"}`);
if (data?.length) {
  for (const row of data) {
    console.log(`   - ${row.title} (${row.slug})`);
  }
} else {
  console.log("   No rows yet — run supabase/seed.sql after schema.sql.");
}
