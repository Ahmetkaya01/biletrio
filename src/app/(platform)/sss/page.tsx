// path: src/app/(platform)/sss/page.tsx
import { Accordion } from "@/components/Accordion";
import Link from "next/link";

export const metadata = {
  title: "Sıkça Sorulan Sorular",
  description: "Biletrio hakkında sık sorulan sorular.",
};

const FAQ = [
  {
    id: "uye",
    title: "Üye olmadan gezebilir miyim?",
    content:
      "Evet. Etkinlikleri keşfetmek için üyelik gerekmez. Bilet satın alırken giriş yapmanız istenir.",
  },
  {
    id: "konser-tur",
    title: "Konser ve tur farkı nedir?",
    content:
      "Konserler canlı müzik etkinlikleridir. Turlar günübirlik veya çok günlük gezi organizasyonlarıdır. Katalogda ayrı bölümlerde listelenirler.",
  },
  {
    id: "iade",
    title: "Bilet iadesi nasıl yapılır?",
    content: (
      <>
        Uygun talepler Biletlerim sayfasından veya destek üzerinden iletilir.
        Koşullar için{" "}
        <Link href="/legal/iade-garantisi" className="font-semibold text-[var(--accent)]">
          İade Garantisi
        </Link>{" "}
        metnine bakın.
      </>
    ),
  },
  {
    id: "qr",
    title: "QR bilet nasıl kullanılır?",
    content:
      "Satın alma sonrası biletinizde QR kod oluşur. Etkinlik girişinde organizatör tarafından okutulur; kullanılmış bilet tekrar geçerli olmaz.",
  },
  {
    id: "org",
    title: "Organizatör olmak istiyorum",
    content: (
      <>
        Başvurular{" "}
        <Link href="/partners" className="font-semibold text-[var(--accent)]">
          Organizasyon ortağı
        </Link>{" "}
        sayfasından alınır. Onay sonrası Biletrio Panel erişimi açılır.
      </>
    ),
  },
];

export default function SssPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
        Yardım
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
        Sıkça Sorulan Sorular
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        Aradığınızı bulamazsanız{" "}
        <Link href="/iletisim" className="font-semibold text-[var(--accent)]">
          iletişime
        </Link>{" "}
        geçin.
      </p>
      <div className="mt-8">
        <Accordion items={FAQ} allowMultiple />
      </div>
    </div>
  );
}
