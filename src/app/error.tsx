// path: src/app/error.tsx
"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app:error]", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
        Bir şeyler ters gitti
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--ink)]">
        Geçici bir hata oluştu
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        Sayfa yüklenirken sorun yaşandı. Tekrar deneyebilir veya ana sayfaya
        dönebilirsiniz.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)]"
        >
          Tekrar dene
        </button>
        <Link
          href="/"
          className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold"
        >
          Ana sayfa
        </Link>
      </div>
    </div>
  );
}
