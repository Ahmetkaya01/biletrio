import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cwd, exit } from "node:process";

const files = [
  "supabase/schema.sql",
  "supabase/upgrades-v3.sql",
];

const unsafeRoleMetadataPattern = /raw_user_meta_data\s*->>\s*'role'/i;
const customerRolePattern = /INSERT INTO public\.profiles[\s\S]*'customer'/i;

const failures = [];

for (const file of files) {
  const contents = readFileSync(join(cwd(), file), "utf8");

  if (unsafeRoleMetadataPattern.test(contents)) {
    failures.push(`${file}: profile trigger must not trust raw_user_meta_data.role`);
  }

  if (!customerRolePattern.test(contents)) {
    failures.push(`${file}: profile trigger must assign new users the customer role`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  exit(1);
}

console.log("Profile trigger security check passed.");
