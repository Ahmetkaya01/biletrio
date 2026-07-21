// path: src/app/dashboard/organizer/scan/actions.ts
"use server";

import { isSupabaseConfigured } from "@/lib/demo-events";
import { createServerClient } from "@/lib/supabase";
import type { ValidateTicketResult } from "@/lib/types";
import { ticketCodeSchema } from "@/lib/validation";

function mapScanError(
  message: string,
): Extract<ValidateTicketResult, { ok: false }>["error"] {
  if (message.includes("ALREADY_USED")) return "ALREADY_USED";
  if (message.includes("CANCELLED")) return "CANCELLED";
  if (message.includes("NOT_FOUND")) return "NOT_FOUND";
  if (message.includes("UNAUTHORIZED")) return "UNAUTHORIZED";
  if (message.includes("VALIDATION")) return "VALIDATION";
  return "UNKNOWN";
}

export async function validateTicketAction(
  raw: unknown,
): Promise<ValidateTicketResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "UNKNOWN" };
  }

  const parsed = ticketCodeSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "VALIDATION" };
  }

  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, error: "UNAUTHORIZED" };
    }

    const { data, error } = await supabase.rpc("validate_and_use_ticket", {
      p_ticket_code: parsed.data.ticketCode,
    });

    if (error) {
      console.error("[scan] RPC", error.message);
      return { ok: false, error: mapScanError(error.message) };
    }

    const rows = (data ?? []) as Array<{
      ticket_id: string;
      ticket_code: string;
      event_title: string;
      holder_email: string;
      status: string;
      scanned_at: string;
    }>;
    const row = rows[0];
    if (!row) {
      return { ok: false, error: "UNKNOWN" };
    }

    return {
      ok: true,
      ticketId: row.ticket_id,
      ticketCode: row.ticket_code,
      eventTitle: row.event_title,
      holderEmail: row.holder_email,
      scannedAt: row.scanned_at,
    };
  } catch (err) {
    console.error("[scan] unexpected", err);
    return { ok: false, error: "UNKNOWN" };
  }
}
