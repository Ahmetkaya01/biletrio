// path: src/app/(platform)/blog/page.tsx
import Link from "next/link";

export const metadata = {
  title: "Blog",
  description: "Biletrio’dan etkinlik ve seyahat yazıları.",
};

const POSTS = [
  {
    slug: "tokat-ballica-rehberi",
    title: "Ballıca Mağarası’na günübirlik: ne beklemeli?",
    excerpt:
      "Pazar ilçesindeki Ballıca rotası, toplanma noktası ve pratik ipuçları.",
    date: "18 Temmuz 2026",
  },
  {
    slug: "konser-mi-tur-mu",
    title: "Konser mi, tur mu? Şehrine göre seçim rehberi",
    excerpt:
      "Hafta sonu planını katalogdaki iki hat üzerinden nasıl kuracağını anlatıyoruz.",
    date: "12 Temmuz 2026",
  },
  {
    slug: "bilet-guvenligi",
    title: "QR bilet güvenliği: bilmen gerekenler",
    excerpt:
      "Biletinizi paylaşırken ve girişte nelere dikkat etmelisiniz?",
    date: "5 Temmuz 2026",
  },
];

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
        Blog
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
        Yazılar
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        Etkinlik keşfi, tur rotaları ve bilet ipuçları.
      </p>

      <ul className="mt-10 space-y-4">
        {POSTS.map((post) => (
          <li key={post.slug}>
            <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 transition hover:border-[color-mix(in_oklab,var(--accent)_35%,var(--line))]">
              <p className="text-xs font-medium text-[var(--muted)]">{post.date}</p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--ink)]">
                {post.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">{post.excerpt}</p>
              <p className="mt-3 text-sm font-semibold text-[var(--accent)]">
                Yakında tam yazı →
              </p>
            </article>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-sm text-[var(--muted)]">
        Etkinliklere dönmek için{" "}
        <Link href="/explore" className="font-semibold text-[var(--accent)]">
          Keşfet
        </Link>
        .
      </p>
    </div>
  );
}
