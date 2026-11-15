import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const schemaPath = join(process.cwd(), "supabase", "schema.sql");
const schema = readFileSync(schemaPath, "utf8");

const handleNewUserMatch = schema.match(
  /CREATE OR REPLACE FUNCTION public\.handle_new_user\(\)[\s\S]*?\$\$;/,
);

assert.ok(handleNewUserMatch, "handle_new_user trigger function must exist");

const handleNewUserSql = handleNewUserMatch[0];

assert.ok(
  !/raw_user_meta_data\s*->>\s*['"]role['"]/.test(handleNewUserSql),
  "handle_new_user must not trust user-editable metadata for profile roles",
);

assert.ok(
  /COALESCE\(NEW\.raw_user_meta_data->>'full_name', ''\)/.test(
    handleNewUserSql,
  ),
  "handle_new_user should still copy the user's full_name metadata",
);

assert.ok(
  /VALUES\s*\([\s\S]*'customer'[\s\S]*\)/.test(handleNewUserSql),
  "new profiles must be created with the customer role by default",
);

console.log("Auth trigger security checks passed");
