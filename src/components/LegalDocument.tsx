// path: src/components/LegalDocument.tsx
import Link from "next/link";
import type { LegalPage } from "@/lib/legal-pages";

export function LegalDocument({ page }: { page: LegalPage }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
        Bilgilendirme
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
        {page.title}
      </h1>
      <p className="mt-3 text-sm text-[var(--muted)]">{page.description}</p>
      <p className="mt-2 text-xs text-[var(--muted)]">
        Son güncelleme: {page.updatedAt}
      </p>

      <div className="mt-10 space-y-8">
        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--ink)]">
              {section.heading}
            </h2>
            <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[var(--muted)]">
              {section.paragraphs.map((p) => (
                <p key={p.slice(0, 48)}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-12 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-xs text-[var(--muted)]">
        Bu metin bilgilendirme amaçlıdır; hukuki danışmanlık yerine geçmez.
        Sorularınız için{" "}
        <Link href="/iletisim" className="font-semibold text-[var(--accent)]">
          İletişim
        </Link>{" "}
        sayfasını kullanın.
      </p>
    </article>
  );
}
