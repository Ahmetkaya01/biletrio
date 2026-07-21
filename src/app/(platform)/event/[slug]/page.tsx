// path: src/app/(platform)/event/[slug]/page.tsx
import { notFound } from "next/navigation";
import { Accordion } from "@/components/Accordion";
import { AddToCartCard } from "@/components/AddToCartCard";
import {
  getDemoEventBySlug,
  isSupabaseConfigured,
} from "@/lib/demo-events";
import { logSupabaseFallback } from "@/lib/supabase-errors";
import { createServerClient } from "@/lib/supabase";
import type { Event, ItineraryDay } from "@/lib/types";

interface EventPageProps {
  params: Promise<{ slug: string }>;
}

async function loadEvent(
  slug: string,
): Promise<{ event: Event; demo: boolean } | null> {
  if (!isSupabaseConfigured()) {
    const demo = getDemoEventBySlug(slug);
    return demo ? { event: demo, demo: true } : null;
  }

  try {
    const supabase = await createServerClient();
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (!error && data) {
      return { event: data as Event, demo: false };
    }
    if (error) {
      logSupabaseFallback("event", error.message);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logSupabaseFallback("event", message);
  }

  const demo = getDemoEventBySlug(slug);
  return demo ? { event: demo, demo: true } : null;
}

export async function generateMetadata({ params }: EventPageProps) {
  const { slug } = await params;
  const loaded = await loadEvent(slug);
  if (!loaded) return { title: "Etkinlik bulunamadı" };
  return {
    title: loaded.event.title,
    description: loaded.event.description,
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params;
  const loaded = await loadEvent(slug);
  if (!loaded) {
    notFound();
  }

  const { event } = loaded;
  const meta = event.meta_data ?? {};
  const itinerary = (event.itinerary ?? []) as ItineraryDay[];
  const city = typeof meta.city === "string" ? meta.city : null;
  const venue = typeof meta.venue === "string" ? meta.venue : null;
  const ageLimit =
    typeof meta.age_limit === "number" ? meta.age_limit : null;
  const meetingPoint =
    typeof meta.meeting_point === "string" ? meta.meeting_point : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article>
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
            {event.type === "concert" ? "Konser" : "Tur"}
            {city ? ` · ${city}` : ""}
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl leading-tight text-[var(--ink)] sm:text-5xl">
            {event.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-[var(--muted)]">
            {event.description}
          </p>

          {event.type === "concert" ? (
            <section className="mt-10 space-y-4">
              <h2 className="font-[family-name:var(--font-display)] text-2xl">
                Konser bilgileri
              </h2>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
                  <dt className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
                    Yaş sınırı
                  </dt>
                  <dd className="mt-2 text-2xl font-medium">
                    {ageLimit != null ? `${ageLimit}+` : "Belirtilmedi"}
                  </dd>
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
                  <dt className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
                    Mekan
                  </dt>
                  <dd className="mt-2 text-2xl font-medium">
                    {venue ?? "Belirtilmedi"}
                  </dd>
                </div>
              </dl>
              {typeof meta.doors_open === "string" ? (
                <p className="text-sm text-[var(--muted)]">
                  Kapı açılışı: {meta.doors_open}
                </p>
              ) : null}
            </section>
          ) : (
            <section className="mt-10 space-y-4">
              <h2 className="font-[family-name:var(--font-display)] text-2xl">
                Tur programı
              </h2>
              {meetingPoint ? (
                <p className="text-sm text-[var(--muted)]">
                  Buluşma noktası: {meetingPoint}
                </p>
              ) : null}
              {itinerary.length > 0 ? (
                <Accordion
                  items={itinerary.map((day) => ({
                    id: `day-${day.day}`,
                    title: `Gün ${day.day} — ${day.title}`,
                    content: (
                      <div className="space-y-3">
                        <p>{day.summary}</p>
                        <ul className="list-disc space-y-1 pl-5">
                          {(day.items ?? []).map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ),
                  }))}
                />
              ) : (
                <p className="text-[var(--muted)]">
                  Program yakında eklenecek.
                </p>
              )}
              {meta.includes_accommodation === true ? (
                <p className="text-sm text-[var(--accent)]">
                  Konaklama dahildir.
                </p>
              ) : meta.includes_accommodation === false ? (
                <p className="text-sm text-[var(--muted)]">
                  Günübirlik tur — konaklama dahil değildir.
                </p>
              ) : null}
            </section>
          )}
        </article>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <AddToCartCard
            eventId={event.id}
            slug={event.slug}
            title={event.title}
            price={Number(event.price)}
            type={event.type}
            remainingCapacity={event.remaining_capacity}
          />
        </div>
      </div>
    </div>
  );
}
