// path: src/app/(platform)/checkout/actions.ts
"use server";

import { isSupabaseConfigured } from "@/lib/demo-events";
import { sendBookingConfirmation } from "@/lib/notifications";
import { authorizeMockPayment } from "@/lib/payments/mock";
import { createServerClient, createServiceClient } from "@/lib/supabase";
import type { PurchaseResult, PurchaseRpcRow } from "@/lib/types";
import { checkoutInputSchema } from "@/lib/validation";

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
    const { data, error } = await service.rpc("purchase_cart_atomic", {
      p_items: items.map((item) => ({
        eventId: item.eventId,
        quantity: item.quantity,
      })),
      p_user_id: user.id,
      p_idempotency_key: idempotencyKey,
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
    const allTicketCodes = Array.isArray(row.ticket_codes)
      ? row.ticket_codes
      : [];

    try {
      await sendBookingConfirmation({
        to: user.email ?? "",
        bookingId: row.booking_id,
        ticketCodes: allTicketCodes,
        amountTry,
      });
    } catch (mailErr) {
      console.error("[checkout] notification failed (booking kept)", mailErr);
    }

    return {
      ok: true,
      bookingId: row.booking_id,
      ticketCodes: allTicketCodes,
    };
  } catch (err) {
    console.error("[checkout] unexpected", err);
    return { ok: false, error: "UNKNOWN" };
  }
}
