import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const checkoutAction = readFileSync(
  join(process.cwd(), "src", "app", "(platform)", "checkout", "actions.ts"),
  "utf8",
);
const schema = readFileSync(join(process.cwd(), "supabase", "schema.sql"), "utf8");
const migration = readFileSync(
  join(process.cwd(), "supabase", "upgrades-v3.sql"),
  "utf8",
);

for (const [label, sql] of [
  ["schema.sql", schema],
  ["upgrades-v3.sql", migration],
]) {
  assert.ok(
    /CREATE OR REPLACE FUNCTION public\.purchase_cart_atomic\(/.test(sql),
    `${label} must define purchase_cart_atomic`,
  );
  assert.ok(
    /GRANT EXECUTE ON FUNCTION public\.purchase_cart_atomic\(jsonb, uuid, uuid\) TO service_role;/.test(
      sql,
    ),
    `${label} must grant purchase_cart_atomic only to the server service role`,
  );
}

assert.ok(
  checkoutAction.includes('service.rpc("purchase_cart_atomic"'),
  "checkout must call the cart-level atomic purchase RPC",
);

assert.ok(
  !/for\s*\(\s*const item of items\s*\)[\s\S]*service\.rpc\("purchase_ticket_atomic"/.test(
    checkoutAction,
  ),
  "checkout must not create per-item bookings that can partially succeed",
);

console.log("Cart atomicity checks passed");
