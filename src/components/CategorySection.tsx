// path: src/components/CategorySection.tsx
import Link from "next/link";
import { EventCard } from "@/components/EventCard";
import type { Event, EventType } from "@/lib/types";

const COPY: Record<
  EventType,
  { title: string; subtitle: string; href: string; eyebrow: string }
> = {
  concert: {
    eyebrow: "Canlı müzik",
    title: "Konserler",
    subtitle: "Açık hava, salon ve festival sahnesi",
    href: "/explore?category=concert",
  },
  tour: {
    eyebrow: "Keşif & gezi",
    title: "Turlar",
    subtitle: "Günübirlik ve çok günlük organizasyonlar",
    href: "/explore?category=tour",
  },
};

interface CategorySectionProps {
  type: EventType;
  events: Event[];
  limit?: number;
}

export function CategorySection({
  type,
  events,
  limit = 8,
}: CategorySectionProps) {
  if (events.length === 0) return null;
  const copy = COPY[type];
  const shown = events.slice(0, limit);

  return (
    <section
      id={type === "concert" ? "konserler" : "turlar"}
      className="scroll-mt-24"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-5">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            {copy.eyebrow}
          </p>
          <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            {copy.title}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">
            {copy.subtitle}
          </p>
        </div>
        <Link
          href={copy.href}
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
