import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const files = ["supabase/schema.sql", "supabase/upgrades-v2.sql"];

function extractHandleNewUser(sql, file) {
  const match = sql.match(
    /CREATE OR REPLACE FUNCTION public\.handle_new_user\(\)[\s\S]*?\n\$\$;/,
  );
  assert.ok(match, `${file} must define public.handle_new_user()`);
  return match[0];
}

for (const file of files) {
  const sql = readFileSync(file, "utf8");
  const functionSql = extractHandleNewUser(sql, file);

  assert.ok(
    functionSql.includes("INSERT INTO public.profiles (id, email, full_name)"),
    `${file} should let profiles.role use the database default`,
  );
  assert.ok(
    !functionSql.includes("raw_user_meta_data->>'role'"),
    `${file} must not trust user-controlled auth metadata for roles`,
  );
  assert.ok(
    !functionSql.includes("INSERT INTO public.profiles (id, email, full_name, role)"),
    `${file} must not write profiles.role during self-service signup`,
  );
}

console.log("Auth profile trigger ignores user-controlled role metadata.");
