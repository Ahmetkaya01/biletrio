// path: src/app/(platform)/iletisim/page.tsx
import Link from "next/link";

export const metadata = {
  title: "İletişim",
  description: "Biletrio ile iletişime geçin.",
};

export default function IletisimPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
        İletişim
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
        Bize yazın
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        Genel sorular, iş birliği ve basın için aşağıdaki kanalları kullanın.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Destek
          </p>
          <a
            href="mailto:destek@biletrio.com"
            className="mt-2 block text-lg font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
          >
            destek@biletrio.com
          </a>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            KVKK başvuruları
          </p>
          <a
            href="mailto:kvkk@biletrio.com"
            className="mt-2 block text-lg font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
          >
            kvkk@biletrio.com
          </a>
        </div>
      </div>

      <form
        action="mailto:destek@biletrio.com"
        method="post"
        encType="text/plain"
        className="mt-10 space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6"
      >
        <p className="text-sm font-semibold text-[var(--ink)]">Mesaj formu</p>
        <label className="block text-sm">
          <span className="text-[var(--muted)]">Adınız</span>
          <input
            name="name"
            required
            className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 outline-none focus:border-[var(--accent)]"
          />
        </label>
        <label className="block text-sm">
          <span className="text-[var(--muted)]">E-posta</span>
          <input
            type="email"
            name="email"
            required
            className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 outline-none focus:border-[var(--accent)]"
          />
        </label>
        <label className="block text-sm">
          <span className="text-[var(--muted)]">Mesaj</span>
          <textarea
            name="message"
            required
            rows={5}
            className="mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 outline-none focus:border-[var(--accent)]"
          />
        </label>
        <button
          type="submit"
          className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white"
        >
          Gönder
        </button>
        <p className="text-xs text-[var(--muted)]">
          Gönder, e-posta istemcini açar. Alternatif:{" "}
          <Link href="/sss" className="font-semibold text-[var(--accent)]">
            SSS
          </Link>
        </p>
      </form>
    </div>
  );
}
