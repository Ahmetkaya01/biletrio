// path: src/app/(platform)/explore/page.tsx
import { CityPicker } from "@/components/CityPicker";
import { EventCard } from "@/components/EventCard";
import { FEATURED_CITIES } from "@/lib/cities";
import { loadPublishedEvents } from "@/lib/events";
import Link from "next/link";

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string;
    city?: string;
    category?: string;
  }>;
}

export const metadata = {
  title: "Keşfet",
};

function typeTabClass(active: boolean) {
  return `flex-1 rounded-xl px-4 py-3 text-center text-sm font-semibold transition ${
    active
      ? "bg-[var(--ink)] text-white"
      : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
  }`;
}

function cityChipClass(active: boolean) {
  return `rounded-xl px-3.5 py-2 text-sm font-medium transition ${
    active
      ? "bg-[var(--accent)] text-white"
      : "bg-[var(--surface)] text-[var(--ink)] ring-1 ring-[var(--line)] hover:ring-[color-mix(in_oklab,var(--accent)_40%,var(--line))]"
  }`;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const city = params.city?.trim() ?? "";
  const category = params.category?.trim() ?? "";

  const { events } = await loadPublishedEvents({ q, city, category });

  const heading = city
    ? `${city}'deki ${
        category === "tour"
          ? "Turlar"
          : category === "concert"
            ? "Konserler"
            : "Etkinlikler"
      }`
    : category === "tour"
      ? "Turlar"
      : category === "concert"
        ? "Konserler"
        : q
          ? `"${q}" sonuçları`
          : "Tüm Etkinlikler";

  const cityHref = (c: string) => {
    const p = new URLSearchParams();
    p.set("city", c);
    if (category) p.set("category", category);
    if (q) p.set("q", q);
    return `/explore?${p.toString()}`;
  };

  const categoryHref = (value: "" | "concert" | "tour") => {
    const p = new URLSearchParams();
    if (value) p.set("category", value);
    if (city) p.set("city", city);
    if (q) p.set("q", q);
    const qs = p.toString();
    return qs ? `/explore?${qs}` : "/explore";
  };

  const clearCityHref = categoryHref(
    category === "concert" || category === "tour" ? category : "",
  );

  const hasFilters = Boolean(q || city || category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Keşfet
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            {heading}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">
            Tür ve şehir seç, ardından ara — sonuçlar anında güncellenir.
          </p>
        </div>
        <p className="rounded-xl bg-[var(--surface-2)] px-3.5 py-2 text-sm font-semibold tabular-nums text-[var(--ink)]">
          {events.length} etkinlik
        </p>
      </header>

      <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
        <div className="grid gap-0 lg:grid-cols-[minmax(0,280px)_1fr]">
          <aside className="border-b border-[var(--line)] bg-[var(--surface-2)]/60 p-5 lg:border-b-0 lg:border-r">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
              Organizasyon türü
            </p>
            <div className="mt-3 flex gap-1 rounded-2xl bg-[var(--surface-2)] p-1 ring-1 ring-[var(--line)]">
              <Link href={categoryHref("")} className={typeTabClass(!category)}>
                Tümü
              </Link>
              <Link
                href={categoryHref("concert")}
                className={typeTabClass(category === "concert")}
              >
                Konser
              </Link>
              <Link
                href={categoryHref("tour")}
                className={typeTabClass(category === "tour")}
              >
                Tur
              </Link>
            </div>

            {hasFilters ? (
              <Link
                href="/explore"
                className="mt-4 inline-flex text-sm font-semibold text-[var(--accent)] hover:underline"
              >
                Filtreleri temizle
              </Link>
            ) : (
              <p className="mt-4 text-xs leading-relaxed text-[var(--muted)]">
                Konser ve tur katalogları ayrı tutulur; şehir ile daraltabilirsin.
              </p>
            )}
          </aside>

          <div className="flex flex-col gap-6 p-5 sm:p-6">
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                  Şehir
                </p>
                {city ? (
                  <Link
                    href={clearCityHref}
                    className="text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    Şehir seçimini kaldır
                  </Link>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={clearCityHref} className={cityChipClass(!city)}>
                  Tümü
                </Link>
                {FEATURED_CITIES.map((c) => (
                  <Link
                    key={c}
                    href={cityHref(c)}
                    className={cityChipClass(city === c)}
                  >
                    {c}
                  </Link>
                ))}
              </div>
            </div>

            <form
              method="get"
              className="flex flex-col gap-3 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-stretch"
            >
              {city ? <input type="hidden" name="city" value={city} /> : null}
              {category ? (
                <input type="hidden" name="category" value={category} />
              ) : null}
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">Etkinlik ara</span>
                <span
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  aria-hidden
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" />
                  </svg>
                </span>
                <input
                  name="q"
                  defaultValue={q}
                  placeholder="Sanatçı, mekan veya tur ara…"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:bg-[var(--surface)]"
                />
              </label>
              <button
                type="submit"
                className="rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-white transition hover:brightness-110 sm:shrink-0"
              >
                Ara
              </button>
            </form>
          </div>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="mt-12 space-y-8">
          <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)] px-6 py-10 text-center">
            <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--ink)]">
              Sonuç bulunamadı
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Başka bir tür veya şehir dene, ya da filtreleri temizle.
            </p>
            <Link
              href="/explore"
              className="mt-5 inline-flex rounded-xl bg-[var(--ink)] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Tüm etkinliklere dön
            </Link>
          </div>
          <CityPicker />
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
