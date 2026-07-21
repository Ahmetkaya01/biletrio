// path: src/app/(platform)/legal/[slug]/page.tsx
import { LegalDocument } from "@/components/LegalDocument";
import { getLegalPage, LEGAL_PAGES } from "@/lib/legal-pages";
import { notFound } from "next/navigation";

interface LegalSlugPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return LEGAL_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: LegalSlugPageProps) {
  const { slug } = await params;
  const page = getLegalPage(slug);
  if (!page) return { title: "Sayfa bulunamadı" };
  return {
    title: page.title,
    description: page.description,
  };
}

export default async function LegalSlugPage({ params }: LegalSlugPageProps) {
  const { slug } = await params;
  const page = getLegalPage(slug);
  if (!page) notFound();
  return <LegalDocument page={page} />;
}
