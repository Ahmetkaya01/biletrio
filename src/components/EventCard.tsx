// path: src/components/EventCard.tsx
import Link from "next/link";
import type { Event } from "@/lib/types";

interface EventCardProps {
  event: Event;
}

const TONE_GRADIENT: Record<string, string> = {
  rose: "linear-gradient(160deg, #fda4af 0%, #e11d48 42%, #7f1d1d 100%)",
  indigo: "linear-gradient(160deg, #a5b4fc 0%, #4f46e5 45%, #1e1b4b 100%)",
  amber: "linear-gradient(160deg, #fcd34d 0%, #f59e0b 40%, #78350f 100%)",
  slate: "linear-gradient(160deg, #cbd5e1 0%, #475569 45%, #0f172a 100%)",
  teal: "linear-gradient(160deg, #5eead4 0%, #0d9488 42%, #134e4a 100%)",
  violet: "linear-gradient(160deg, #d8b4fe 0%, #9333ea 42%, #4c1d95 100%)",
  sky: "linear-gradient(160deg, #7dd3fc 0%, #0284c7 42%, #0c4a6e 100%)",
};

function formatPrice(price: number): string {
  return (
    price.toLocaleString("tr-TR", { maximumFractionDigits: 0 }) + "₺"
  );
}

export function EventCard({ event }: EventCardProps) {
  const city =
    typeof event.meta_data?.city === "string" ? event.meta_data.city : "—";
  const venue =
    typeof event.meta_data?.venue === "string"
      ? event.meta_data.venue
      : typeof event.meta_data?.meeting_point === "string"
        ? event.meta_data.meeting_point
        : "Mekan yakında";
  const dateLabel =
    typeof event.meta_data?.date_label === "string"
      ? event.meta_data.date_label
      : null;
  const tone =
    typeof event.meta_data?.image_tone === "string"
      ? event.meta_data.image_tone
      : "rose";
  const soldOut = event.remaining_capacity <= 0;

  return (
    <Link
      href={`/event/${event.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition duration-300 hover:border-[color-mix(in_oklab,var(--accent)_35%,var(--line))] hover:bg-[var(--surface)]"
    >
      <div
        className="relative aspect-[5/4] overflow-hidden"
        style={{
          background: TONE_GRADIENT[tone] ?? TONE_GRADIENT.rose,
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='1' fill-rule='evenodd'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40'/%3E%3C/g%3E%3C/svg%3E\")",
          }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.05)_0%,rgba(15,23,42,0.15)_40%,rgba(15,23,42,0.78)_100%)]" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-md border border-white/20 bg-white/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-sm">
            {event.type === "concert" ? "Konser" : "Tur"}
          </span>
          <span className="rounded-md border border-white/20 bg-black/25 px-2 py-1 text-[10px] font-medium tracking-wide text-white/95 backdrop-blur-sm">
            {city}
          </span>
        </div>

        {soldOut ? (
          <span className="absolute right-3 top-3 rounded-md bg-[var(--ink)] px-2.5 py-1 text-[11px] font-semibold text-white">
            Tükendi
          </span>
        ) : null}

        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="font-[family-name:var(--font-display)] text-xl font-bold leading-snug tracking-tight text-white">
            {event.title}
          </h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          {dateLabel ? (
            <p className="text-sm font-semibold text-[var(--ink)]">{dateLabel}</p>
          ) : null}
          <p className="line-clamp-1 text-sm text-[var(--muted)]">{venue}</p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              Başlayan
            </p>
            <p className="mt-0.5 text-xl font-bold tabular-nums tracking-tight text-[var(--ink)]">
              {soldOut ? "—" : formatPrice(Number(event.price))}
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-sm font-bold transition duration-200 ${
              soldOut
                ? "bg-[var(--surface-2)] text-[var(--muted)]"
                : "bg-[var(--accent)] text-white group-hover:brightness-110 group-hover:shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_22%,transparent)]"
            }`}
          >
            {soldOut ? "Dolu" : "Bilet al"}
          </span>
        </div>
      </div>
    </Link>
  );
}
