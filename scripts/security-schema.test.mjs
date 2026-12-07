import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";

const schema = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");

assert.match(
  schema,
  /INSERT INTO public\.profiles \(id, email, full_name, role\)[\s\S]*'customer'/,
  "new profiles must default to the customer role",
);

assert.doesNotMatch(
  schema,
  /raw_user_meta_data\s*->>\s*'role'/,
  "signup metadata must not control authorization roles",
);

console.log("security schema checks passed");
