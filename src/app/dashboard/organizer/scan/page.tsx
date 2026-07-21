// path: src/app/dashboard/organizer/scan/page.tsx
import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase";
import { ScannerClient } from "./ScannerClient";

export const metadata = {
  title: "Kapı kontrolü (QR)",
};

export default async function OrganizerScanPage() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/organizer/scan");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const role = profile?.role ?? "customer";
  if (role !== "organizer" && role !== "admin") {
    redirect("/partners");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
            Operasyon
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold sm:text-4xl">
            Kapı kontrolü
          </h1>
          <p className="mt-2 text-[var(--muted)]">
            QR tarayın veya bilet kodunu girin — geçerli biletler tek seferlik
            işaretlenir.
          </p>
        </div>
        <Link
          href="/dashboard/organizer"
          className="text-sm font-medium text-[var(--accent)] hover:underline"
        >
          ← Panele dön
        </Link>
      </header>

      <ScannerClient />
    </div>
  );
}
