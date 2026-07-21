// path: src/app/partners/page.tsx
import Link from "next/link";

export const metadata = {
  title: "Organizasyon ortağı olmak",
  description:
    "Etkinliklerinizi Biletrio’da satmak için partner başvurusu yapın.",
};

export default function PartnersPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
        Partner
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold text-[var(--ink)] sm:text-5xl">
        Organizasyon ortağı olmak
      </h1>
      <p className="mt-5 text-lg text-[var(--muted)]">
        Biletrio public vitrini bilet alanlar içindir. Etkinlik yayınlamak ve
        stok yönetmek isteyen organizatörler başvuru sonrası manuel onaylanır —
        self-serve “anında organizatör ol” yoktur.
      </p>

      <ul className="mt-8 space-y-3 text-[var(--muted)]">
        <li className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
          Konser, festival ve tur etkinliklerinizi şehir bazlı katalogda yayınlayın
        </li>
        <li className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
          Anlık stok ve satış özeti paneline erişin
        </li>
        <li className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
          Onay sonrası komisyon / sözleşme koşulları ayrıca paylaşılır
        </li>
      </ul>

      <div className="mt-10 flex flex-wrap gap-3">
        <a
          href="mailto:partners@biletrio.com?subject=Biletrio%20organizat%C3%B6r%20ba%C5%9Fvurusu"
          className="rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-ink)] transition hover:brightness-110"
        >
          Başvuru e-postası gönder
        </a>
        <Link
          href="/explore"
          className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-6 py-3 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
        >
          Etkinliklere dön
        </Link>
      </div>

      <p className="mt-8 text-sm text-[var(--muted)]">
        Zaten onaylı organizatör hesabınız varsa paneli doğrudan açabilirsiniz:{" "}
        <Link
          href="/login?next=/dashboard/organizer"
          className="font-medium text-[var(--accent)] hover:underline"
        >
          Giriş yap → panel
        </Link>
      </p>
    </div>
  );
}
