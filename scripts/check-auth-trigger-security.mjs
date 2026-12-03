import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const schema = readFileSync(join(process.cwd(), "supabase", "schema.sql"), "utf8");
const migration = readFileSync(
  join(process.cwd(), "supabase", "upgrades-v4.sql"),
  "utf8",
);

function extractHandleNewUser(sql) {
  const match = sql.match(
    /CREATE OR REPLACE FUNCTION public\.handle_new_user\(\)[\s\S]*?\$\$;/,
  );
  assert.ok(match, "handle_new_user trigger function must exist");
  return match[0];
}

for (const [label, sql] of [
  ["schema.sql", extractHandleNewUser(schema)],
  ["upgrades-v4.sql", extractHandleNewUser(migration)],
]) {
  assert.ok(
    !/raw_user_meta_data\s*->>\s*['"]role['"]/.test(sql),
    `${label} must not trust user-editable metadata for profile roles`,
  );

  assert.ok(
    /COALESCE\(NEW\.raw_user_meta_data->>'full_name', ''\)/.test(sql),
    `${label} should still copy the user's full_name metadata`,
  );

  assert.ok(
    /VALUES\s*\([\s\S]*'customer'[\s\S]*\)/.test(sql),
    `${label} must create new profiles with the customer role`,
  );
}

console.log("Auth trigger security checks passed");
