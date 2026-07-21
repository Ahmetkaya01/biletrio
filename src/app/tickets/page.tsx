// path: src/app/tickets/page.tsx
import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase";
import type { Booking, Ticket } from "@/lib/types";
import { CancelBookingButton } from "./CancelBookingButton";

export const metadata = {
  title: "Biletlerim",
};

type TicketRow = Ticket & {
  events: { title: string; slug: string } | null;
};

export default async function TicketsPage() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/tickets");
  }

  const { data: bookingsData } = await supabase
    .from("bookings")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const bookings = (bookingsData ?? []) as Booking[];

  const { data: ticketsData } = await supabase
    .from("tickets")
    .select("*, events(title, slug)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const tickets = (ticketsData ?? []) as TicketRow[];

  const ticketsByBooking = tickets.reduce<Record<string, TicketRow[]>>(
    (acc, t) => {
      (acc[t.booking_id] ??= []).push(t);
      return acc;
    },
    {},
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold">
          Biletlerim
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          QR içeriği bilet kodunuzdur. Kapıda bu kodu gösterin.
        </p>
      </header>

      {bookings.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 text-[var(--muted)]">
          Henüz biletiniz yok.{" "}
          <Link href="/explore" className="text-[var(--accent)] hover:underline">
            Etkinliklere göz atın
          </Link>
        </div>
      ) : (
        <ul className="mt-10 space-y-6">
          {bookings.map((booking) => {
            const group = ticketsByBooking[booking.id] ?? [];
            const canCancel = booking.payment_status === "paid";
            return (
              <li
                key={booking.id}
                className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
                      {new Date(booking.created_at).toLocaleString("tr-TR")} ·{" "}
                      {booking.payment_status}
                    </p>
                    <p className="mt-1 font-medium tabular-nums">
                      {Number(booking.total_amount).toLocaleString("tr-TR", {
                        style: "currency",
                        currency: "TRY",
                        maximumFractionDigits: 0,
                      })}
                    </p>
                    <p className="mt-1 font-mono text-xs text-[var(--muted)]">
                      {booking.id}
                    </p>
                  </div>
                  {canCancel ? (
                    <CancelBookingButton bookingId={booking.id} />
                  ) : null}
                </div>

                <ul className="mt-4 space-y-3">
                  {group.map((ticket) => (
                    <li
                      key={ticket.id}
                      className="rounded-xl bg-[var(--surface-2)] px-4 py-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-medium">
                            {ticket.events?.title ?? "Etkinlik"}
                          </p>
                          <p className="mt-1 font-mono text-lg tracking-wider text-[var(--ink)]">
                            {ticket.ticket_code}
                          </p>
                          <p className="mt-1 text-xs text-[var(--muted)]">
                            Durum: {ticket.status}
                            {ticket.scanned_at
                              ? ` · tarandı ${new Date(ticket.scanned_at).toLocaleString("tr-TR")}`
                              : ""}
                          </p>
                        </div>
                        {ticket.events?.slug ? (
                          <Link
                            href={`/event/${ticket.events.slug}`}
                            className="text-sm text-[var(--accent)] hover:underline"
                          >
                            Etkinlik →
                          </Link>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
