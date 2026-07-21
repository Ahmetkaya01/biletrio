// path: src/app/dashboard/organizer/page.tsx
import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase";
import type { Event } from "@/lib/types";
import { CreateEventForm } from "./CreateEventForm";

export const metadata = {
  title: "Organizatör Paneli",
};

export default async function OrganizerDashboardPage() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/organizer");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  const role = profile?.role ?? "customer";
  const canManage = role === "organizer" || role === "admin";

  const { data: eventsData } = canManage
    ? await supabase
        .from("events")
        .select("*")
        .eq("organizer_id", user.id)
        .order("created_at", { ascending: false })
    : { data: [] as Event[] };

  const events = (eventsData ?? []) as Event[];

  const salesByEvent = events.reduce<Record<string, number>>((acc, event) => {
    acc[event.id] = Math.max(
      0,
      event.total_capacity - event.remaining_capacity,
    );
    return acc;
  }, {});

  const maxSales = Math.max(1, ...Object.values(salesByEvent), 1);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl">
            Organizatör
          </h1>
          <p className="mt-2 text-[var(--muted)]">
            {profile?.full_name || profile?.email || user.email} · rol: {role}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          {canManage ? (
            <Link
              href="/dashboard/organizer/scan"
              className="rounded-full bg-[var(--accent)] px-4 py-2 font-semibold text-[var(--accent-ink)]"
            >
              Kapı kontrolü (QR)
            </Link>
          ) : null}
          <Link href="/explore" className="self-center text-[var(--accent)]">
            Keşfet →
          </Link>
        </div>
      </header>

      {!canManage ? (
        <div className="mt-10 space-y-6">
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--ink)]">
              Organizatör paneli kilitli
            </h2>
            <p className="mt-3 text-[var(--muted)]">
              Giriş yaptınız, fakat hesabınız hâlâ{" "}
              <strong className="text-[var(--ink)]">müşteri (customer)</strong>{" "}
              rolünde. Public vitrin ile organizatör paneli ayrıdır — panel
              arayüzü (stok, satış, QR tarama, etkinlik oluşturma) yalnızca{" "}
              <code className="text-[var(--ink)]">organizer</code> rolüyle açılır.
            </p>
            <p className="mt-4 text-sm text-[var(--muted)]">
              MVP için Supabase SQL Editor’de şunu çalıştırın (e-postanızla):
            </p>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-[var(--surface-2)] p-4 text-xs text-[var(--ink)]">
              {`UPDATE public.profiles
SET role = 'organizer'
WHERE email = '${profile?.email || user.email || "SIZIN@EMAIL.com"}';`}
            </pre>
            <p className="mt-3 text-sm text-[var(--muted)]">
              Sonra bu sayfayı yenileyin:{" "}
              <Link
                href="/dashboard/organizer"
                className="font-medium text-[var(--accent)] hover:underline"
              >
                /dashboard/organizer
              </Link>
            </p>
            <Link
              href="/partners"
              className="mt-6 inline-flex rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold"
            >
              Partner başvuru sayfası
            </Link>
          </div>
        </div>
      ) : (
        <>
          <section className="mt-10">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">
              Anlık stok
            </h2>
            {events.length === 0 ? (
              <p className="mt-3 text-[var(--muted)]">
                Henüz etkinlik yok. Aşağıdan oluşturun veya seed.sql çalıştırın.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
                {events.map((event) => {
                  const sold =
                    event.total_capacity - event.remaining_capacity;
                  const pct =
                    event.total_capacity > 0
                      ? Math.round(
                          (event.remaining_capacity / event.total_capacity) *
                            100,
                        )
                      : 0;
                  return (
                    <li
                      key={event.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                    >
                      <div>
                        <Link
                          href={`/event/${event.slug}`}
                          className="font-medium hover:text-[var(--accent)]"
                        >
                          {event.title}
                        </Link>
                        <p className="text-sm text-[var(--muted)]">
                          {event.remaining_capacity} / {event.total_capacity}{" "}
                          kaldı · {sold} satıldı
                        </p>
                      </div>
                      <div className="w-40">
                        <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                          <div
                            className="h-full rounded-full bg-[var(--accent)] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="mt-1 text-right text-xs text-[var(--muted)]">
                          %{pct} stok
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="mt-12">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">
              Satış grafiği
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Etkinlik başına satılan bilet adedi (CSS bar chart).
            </p>
            <div className="mt-6 space-y-4">
              {events.map((event) => {
                const sold = salesByEvent[event.id] ?? 0;
                const width = Math.round((sold / maxSales) * 100);
                return (
                  <div key={`chart-${event.id}`}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="truncate pr-4">{event.title}</span>
                      <span className="tabular-nums text-[var(--muted)]">
                        {sold}
                      </span>
                    </div>
                    <div className="h-8 overflow-hidden rounded-lg bg-[var(--surface-2)]">
                      <div
                        className="flex h-full items-center rounded-lg bg-[var(--accent)] px-2 text-xs text-[var(--accent-ink)] transition-all duration-500"
                        style={{ width: `${Math.max(width, sold > 0 ? 8 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-12">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">
              Yeni etkinlik
            </h2>
            <CreateEventForm />
          </section>
        </>
      )}
    </div>
  );
}
