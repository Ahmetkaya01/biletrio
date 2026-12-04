import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const schema = readFileSync(join(root, "supabase", "schema.sql"), "utf8");
const upgrade = readFileSync(join(root, "supabase", "upgrades-v3.sql"), "utf8");
const checkoutAction = readFileSync(
  join(root, "src", "app", "(platform)", "checkout", "actions.ts"),
  "utf8",
);

function extractPurchaseCartFunction(sql, label) {
  const match = sql.match(
    /CREATE OR REPLACE FUNCTION public\.purchase_cart_atomic\([\s\S]*?\nEND;\n\$\$;/,
  );
  assert.ok(match, `${label} must define purchase_cart_atomic`);
  return match[0];
}

function countMatches(text, pattern) {
  return [...text.matchAll(pattern)].length;
}

function assertInOrder(text, needles, label) {
  let cursor = -1;
  for (const needle of needles) {
    const index = text.indexOf(needle, cursor + 1);
    assert.notEqual(index, -1, `${label} must include ${needle}`);
    assert.ok(
      index > cursor,
      `${label} must keep ${needle} after the previous checkpoint`,
    );
    cursor = index;
  }
}

function assertCartRpc(sql, label) {
  const fn = extractPurchaseCartFunction(sql, label);

  assert.equal(
    countMatches(fn, /INSERT INTO public\.bookings/g),
    1,
    `${label} must create one booking for the whole cart`,
  );
  assert.equal(
    countMatches(fn, /UPDATE public\.events e/g),
    1,
    `${label} must decrement capacity in one post-booking write phase`,
  );
  assert.ok(
    /WHERE b\.idempotency_key = p_idempotency_key\s+FOR UPDATE/.test(fn),
    `${label} must lock existing idempotency keys before writing`,
  );
  assert.ok(
    /SUM\(\(item->>'quantity'\)::int\)::int AS quantity[\s\S]*GROUP BY 1/.test(
      fn,
    ),
    `${label} must aggregate duplicate cart items before capacity checks`,
  );
  assert.ok(
    /v_item_count < 1 OR v_item_count > 10/.test(fn),
    `${label} must bound cart size`,
  );
  assert.ok(
    /v_quantity IS NULL OR v_quantity < 1 OR v_quantity > 20/.test(fn),
    `${label} must bound per-event ticket quantity`,
  );
  assert.ok(
    /v_event\.remaining_capacity < v_quantity/.test(fn),
    `${label} must reject insufficient capacity before writing tickets`,
  );
  assertInOrder(
    fn,
    [
      "WHERE b.idempotency_key = p_idempotency_key",
      "-- Validate and lock every event before any write",
      "IF v_event.remaining_capacity < v_quantity THEN",
      "INSERT INTO public.bookings",
      "UPDATE public.events e",
      "INSERT INTO public.tickets",
    ],
    label,
  );

  const grants = sql.slice(sql.indexOf("purchase_cart_atomic"));
  assert.ok(
    /REVOKE ALL ON FUNCTION public\.purchase_cart_atomic\(jsonb, uuid, uuid\) FROM anon, authenticated;/.test(
      grants,
    ),
    `${label} must keep the cart RPC unavailable to client roles`,
  );
  assert.ok(
    /GRANT EXECUTE ON FUNCTION public\.purchase_cart_atomic\(jsonb, uuid, uuid\) TO service_role;/.test(
      grants,
    ),
    `${label} must allow only the service role to execute checkout`,
  );
}

assertCartRpc(schema, "schema.sql");
assertCartRpc(upgrade, "upgrades-v3.sql");

assert.ok(
  /service\.rpc\("purchase_cart_atomic"/.test(checkoutAction),
  "checkout action must call the cart-level RPC",
);
assert.ok(
  /p_items:\s*items\.map\(\(item\) => \(\{[\s\S]*eventId: item\.eventId,[\s\S]*quantity: item\.quantity,[\s\S]*\}\)\)/.test(
    checkoutAction,
  ),
  "checkout action must send every cart item to the RPC",
);
assert.equal(
  countMatches(checkoutAction, /service\.rpc\(/g),
  1,
  "checkout action must not loop over per-item RPC calls",
);
assert.ok(
  !/deriveItemKey|purchase_ticket_atomic/.test(checkoutAction),
  "checkout action must not split one cart into per-item idempotency keys",
);

console.log("Cart checkout atomicity checks passed");
