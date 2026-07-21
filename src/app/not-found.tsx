// path: src/app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
        404
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold text-[var(--ink)]">
        Bulunamadı
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        Aradığınız sayfa veya etkinlik yok ya da yayından kaldırılmış olabilir.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/explore"
          className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-ink)]"
        >
          Etkinlikleri keşfet
        </Link>
        <Link
          href="/"
          className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold"
        >
          Ana sayfa
        </Link>
      </div>
    </div>
  );
}
