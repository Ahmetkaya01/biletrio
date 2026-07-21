// path: src/app/(platform)/checkout/actions.ts
"use server";

import { createHash } from "crypto";
import { isSupabaseConfigured } from "@/lib/demo-events";
import { sendBookingConfirmation } from "@/lib/notifications";
import { authorizeMockPayment } from "@/lib/payments/mock";
import { createServerClient, createServiceClient } from "@/lib/supabase";
import type { PurchaseResult, PurchaseRpcRow } from "@/lib/types";
import { checkoutInputSchema } from "@/lib/validation";

function deriveItemKey(baseKey: string, eventId: string): string {
  const hex = createHash("sha256")
    .update(`${baseKey}:${eventId}`)
    .digest("hex");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `a${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join("-");
}

function mapRpcError(
  message: string,
): Extract<PurchaseResult, { ok: false }>["error"] {
  if (message.includes("OUT_OF_STOCK")) return "OUT_OF_STOCK";
  if (message.includes("VALIDATION")) return "VALIDATION";
  return "UNKNOWN";
}

export async function checkoutAction(raw: unknown): Promise<PurchaseResult> {
  const parsed = checkoutInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "VALIDATION" };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, error: "UNKNOWN" };
  }

  const { items, idempotencyKey } = parsed.data;

  try {
    const supabase = await createServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { ok: false, error: "UNAUTHENTICATED" };
    }

    const amountTry = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    // TODO: real payment provider (Stripe / Iyzico)
    const payment = await authorizeMockPayment({
      userId: user.id,
      amountTry,
      idempotencyKey,
    });

    if (!payment.approved) {
      return { ok: false, error: "UNKNOWN" };
    }

    const service = createServiceClient();
    const allTicketCodes: string[] = [];
    let primaryBookingId: string | null = null;

    for (const item of items) {
      const itemKey = deriveItemKey(idempotencyKey, item.eventId);

      const { data, error } = await service.rpc("purchase_ticket_atomic", {
        p_event_id: item.eventId,
        p_user_id: user.id,
        p_quantity: item.quantity,
        p_idempotency_key: itemKey,
      });

      if (error) {
        console.error("[checkout] RPC error", {
          code: error.code,
          message: error.message,
        });
        return { ok: false, error: mapRpcError(error.message) };
      }

      const rows = (data ?? []) as PurchaseRpcRow[];
      const row = rows[0];
      if (!row?.booking_id) {
        return { ok: false, error: "UNKNOWN" };
      }

      primaryBookingId ??= row.booking_id;
      if (Array.isArray(row.ticket_codes)) {
        allTicketCodes.push(...row.ticket_codes);
      }
    }

    if (!primaryBookingId) {
      return { ok: false, error: "UNKNOWN" };
    }

    try {
      await sendBookingConfirmation({
        to: user.email ?? "",
        bookingId: primaryBookingId,
        ticketCodes: allTicketCodes,
        amountTry,
      });
    } catch (mailErr) {
      console.error("[checkout] notification failed (booking kept)", mailErr);
    }

    return {
      ok: true,
      bookingId: primaryBookingId,
      ticketCodes: allTicketCodes,
    };
  } catch (err) {
    console.error("[checkout] unexpected", err);
    return { ok: false, error: "UNKNOWN" };
  }
}
