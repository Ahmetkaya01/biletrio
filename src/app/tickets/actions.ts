// path: src/app/tickets/actions.ts
"use server";

import { isSupabaseConfigured } from "@/lib/demo-events";
import { sendCancellationNotice } from "@/lib/notifications";
import { createServerClient } from "@/lib/supabase";
import type { CancelBookingResult } from "@/lib/types";
import { cancelBookingSchema } from "@/lib/validation";

function mapCancelError(
  message: string,
): Extract<CancelBookingResult, { ok: false }>["error"] {
  if (message.includes("NOT_FOUND")) return "NOT_FOUND";
  if (message.includes("UNAUTHORIZED")) return "UNAUTHORIZED";
  if (message.includes("VALIDATION")) return "VALIDATION";
  return "UNKNOWN";
}

export async function cancelBookingAction(
  raw: unknown,
): Promise<CancelBookingResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "UNKNOWN" };
  }

  const parsed = cancelBookingSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "VALIDATION" };
  }

  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, error: "UNAUTHENTICATED" };
    }

    const { data, error } = await supabase.rpc("cancel_booking_atomic", {
      p_booking_id: parsed.data.bookingId,
    });

    if (error) {
      console.error("[cancel] RPC", error.message);
      return { ok: false, error: mapCancelError(error.message) };
    }

    const rows = (data ?? []) as Array<{
      booking_id: string;
      payment_status: string;
      restored_tickets: number;
      refund_amount: number;
    }>;
    const row = rows[0];
    if (!row) {
      return { ok: false, error: "UNKNOWN" };
    }

    try {
      await sendCancellationNotice({
        to: user.email ?? "",
        bookingId: row.booking_id,
        restoredTickets: Number(row.restored_tickets),
        refundAmount: Number(row.refund_amount),
      });
    } catch (mailErr) {
      console.error("[cancel] notification failed (cancel kept)", mailErr);
    }

    return {
      ok: true,
      bookingId: row.booking_id,
      restoredTickets: Number(row.restored_tickets),
      refundAmount: Number(row.refund_amount),
    };
  } catch (err) {
    console.error("[cancel] unexpected", err);
    return { ok: false, error: "UNKNOWN" };
  }
}
