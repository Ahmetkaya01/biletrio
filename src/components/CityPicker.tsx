// path: src/components/CityPicker.tsx
import Link from "next/link";
import { FEATURED_CITIES } from "@/lib/cities";

interface CityPickerProps {
  title?: string;
  subtitle?: string;
}

export function CityPicker({
  title = "Şehrini seç",
  subtitle = "Şehrindeki etkinlikleri görmek için bulunduğun şehri seç",
}: CityPickerProps) {
  return (
    <div className="rounded-2xl bg-[var(--surface)] p-6 shadow-[0_8px_30px_-16px_rgba(0,0,0,0.2)] sm:p-8">
      <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--ink)]">
        {title}
      </h2>
      <p className="mt-2 text-sm text-[var(--muted)]">{subtitle}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {FEATURED_CITIES.map((city) => (
          <Link
            key={city}
            href={`/explore?city=${encodeURIComponent(city)}`}
            className="rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
          >
            {city}
          </Link>
        ))}
      </div>
    </div>
  );
}
