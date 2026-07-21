// path: src/components/SiteFooter.tsx
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { FEATURED_CITIES } from "@/lib/cities";
import { FOOTER_LINK_COLUMNS } from "@/lib/legal-pages";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--line)] bg-[var(--ink)] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr_0.9fr]">
          <div>
            <BrandLogo size="md" />
            <p className="mt-3 max-w-sm text-sm text-white/70">
              Konser ve tur organizasyonlarını ayrı keşfet; güvenli bilet al.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-6 text-sm">
              <div>
                <p className="font-semibold uppercase tracking-wide text-white/50">
                  Organizasyonlar
                </p>
                <ul className="mt-3 space-y-2 text-white/80">
                  <li>
                    <Link
                      href="/explore?category=concert"
                      className="hover:text-white"
                    >
                      Konserler
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/explore?category=tour"
                      className="hover:text-white"
                    >
                      Turlar
                    </Link>
                  </li>
                  <li>
                    <Link href="/explore" className="hover:text-white">
                      Tüm etkinlikler
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wide text-white/50">
                  Hesap
                </p>
                <ul className="mt-3 space-y-2 text-white/80">
                  <li>
                    <Link href="/login" className="hover:text-white">
                      Giriş
                    </Link>
                  </li>
                  <li>
                    <Link href="/register" className="hover:text-white">
                      Kayıt ol
                    </Link>
                  </li>
                  <li>
                    <Link href="/partners" className="hover:text-white">
                      Organizasyon ortağı olmak
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-6">
              <p className="font-semibold uppercase tracking-wide text-white/50">
                Şehirler
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/80">
                {FEATURED_CITIES.slice(0, 6).map((city) => (
                  <li key={city}>
                    <Link
                      href={`/explore?city=${encodeURIComponent(city)}`}
                      className="hover:text-white"
                    >
                      {city}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {FOOTER_LINK_COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-semibold uppercase tracking-wide text-white/50">
                {column.title}
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-white/80">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.href}-${link.label}`}>
                    <Link href={link.href} className="hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/40">
        © Biletrio tüm hakları saklıdır
      </div>
    </footer>
  );
}
