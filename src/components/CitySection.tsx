// path: src/components/CitySection.tsx
import Link from "next/link";
import { EventCard } from "@/components/EventCard";
import type { Event } from "@/lib/types";

interface CitySectionProps {
  city: string;
  events: Event[];
  limit?: number;
}

export function CitySection({ city, events, limit = 8 }: CitySectionProps) {
  if (events.length === 0) return null;
  const shown = events.slice(0, limit);

  return (
    <section className="scroll-mt-24">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Şehir
          </p>
          <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            {city}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Bu şehirdeki popüler etkinlikler
          </p>
        </div>
        <Link
          href={`/explore?city=${encodeURIComponent(city)}`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          Tümünü gör
          <span aria-hidden>→</span>
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </section>
  );
}
