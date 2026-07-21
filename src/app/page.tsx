// path: src/app/page.tsx
import Link from "next/link";
import { CategorySection } from "@/components/CategorySection";
import { CityPicker } from "@/components/CityPicker";
import { CitySection } from "@/components/CitySection";
import { FEATURED_CITIES } from "@/lib/cities";
import { groupEventsByCity, groupEventsByType } from "@/lib/demo-events";
import { loadPublishedEvents } from "@/lib/events";

export default async function HomePage() {
  const { events } = await loadPublishedEvents();
  const byType = groupEventsByType(events);
  const byCity = groupEventsByCity(events);

  const orderedCities = [
    ...FEATURED_CITIES.filter((c) => (byCity[c]?.length ?? 0) > 0),
    ...Object.keys(byCity).filter(
      (c) => !(FEATURED_CITIES as readonly string[]).includes(c),
    ),
  ];

  const hasEvents = events.length > 0;

  return (
    <>
      <section
        className="relative overflow-hidden text-white"
        style={{
          background:
            "radial-gradient(120% 90% at 10% 0%, #be123c 0%, transparent 45%), linear-gradient(135deg, var(--hero-from), var(--hero-to))",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
          }}
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
          <div className="animate-[fadeUp_0.7s_ease_both]">
            <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">
              Şehrin tadını{" "}
              <span className="text-[#fda4af]">Biletrio</span>
              &apos;le çıkar!
            </h1>
            <p className="mt-5 max-w-xl text-base text-white/75 sm:text-lg">
              Konserleri ve turları ayrı ayrı keşfet. Üyelik olmadan gezebilir,
              bilet alırken giriş yaparsın.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/explore?category=concert"
                className="rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-white transition hover:brightness-110"
              >
                Konserler
              </Link>
              <Link
                href="/explore?category=tour"
                className="rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Turlar
              </Link>
              <a
                href="#sehir-sec"
                className="rounded-full border border-white/25 bg-transparent px-6 py-3 text-sm font-semibold text-white/90 transition hover:bg-white/10"
              >
                Şehir seç
              </a>
            </div>
          </div>

          <div
            id="sehir-sec"
            className="animate-[fadeUp_0.85s_0.08s_ease_both]"
          >
            <CityPicker />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6">
        {!hasEvents ? (
          <p className="text-[var(--muted)]">
            Henüz yayınlanmış etkinlik yok.
          </p>
        ) : (
          <>
            <CategorySection type="concert" events={byType.concert} />
            <CategorySection type="tour" events={byType.tour} />

            {orderedCities.length > 0 ? (
              <div className="space-y-16 border-t border-[var(--line)] pt-16">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
                    Konum
                  </p>
                  <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
                    Şehirlere göre
                  </h2>
                  <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">
                    Aynı katalogu bulunduğun şehirden filtrele
                  </p>
                </div>
                {orderedCities.map((city) => (
                  <CitySection
                    key={city}
                    city={city}
                    events={byCity[city] ?? []}
                  />
                ))}
              </div>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
