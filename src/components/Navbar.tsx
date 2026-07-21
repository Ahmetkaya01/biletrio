// path: src/components/Navbar.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useId, useState, useTransition } from "react";
import { signOutAction } from "@/app/(auth)/actions";
import { BrandLogo } from "@/components/BrandLogo";
import { FEATURED_CITIES } from "@/lib/cities";
import { createClient as createBrowserClient } from "@/lib/supabase/browser";
import { useCartStore } from "@/store/useCartStore";

export function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const menuId = useId();
  const itemCount = useCartStore((s) => s.getItemCount());
  const [q, setQ] = useState("");
  const [cartReady, setCartReady] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [userLabel, setUserLabel] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, startSignOut] = useTransition();

  const exploreCategory = searchParams.get("category");
  const onExplore = pathname.startsWith("/explore");
  const navActive = (href: "concert" | "tour" | "all") => {
    if (!onExplore) return false;
    if (href === "all") return !exploreCategory;
    return exploreCategory === href;
  };

  useEffect(() => {
    setCartReady(true);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const supabase = createBrowserClient();

    function applyUser(
      user: { email?: string | null; user_metadata?: Record<string, unknown> } | null,
    ) {
      if (!user) {
        setUserLabel(null);
        setAuthReady(true);
        return;
      }
      const fullName = user.user_metadata?.full_name;
      const label =
        typeof fullName === "string" && fullName.trim()
          ? fullName.trim()
          : (user.email ?? "Hesabım");
      setUserLabel(label);
      setAuthReady(true);
    }

    void supabase.auth.getUser().then(({ data }) => {
      applyUser(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applyUser(session?.user ?? null);
      router.refresh();
    });

    return () => subscription.unsubscribe();
  }, [router]);

  const shownCount = cartReady ? itemCount : 0;

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    setMenuOpen(false);
    router.push(query ? `/explore?q=${encodeURIComponent(query)}` : "/explore");
  }

  function onSignOut() {
    startSignOut(async () => {
      setMenuOpen(false);
      await signOutAction();
    });
  }

  const linkClass = (active: boolean) =>
    `min-h-11 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
      active
        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
        : "text-[var(--ink)] hover:bg-[var(--surface-2)]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--surface)]/95 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <BrandLogo size="md" className="shrink-0" />

        <form
          onSubmit={onSearch}
          className="mx-1 hidden min-w-0 flex-1 items-center gap-2 sm:mx-4 sm:flex sm:max-w-xl"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Etkinlik, sanatçı veya mekan ara…"
            className="min-h-11 w-full rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5 text-sm outline-none transition focus:border-[var(--accent)] focus:bg-[var(--surface)]"
          />
          <button
            type="submit"
            className="min-h-11 shrink-0 rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)]"
          >
            Ara
          </button>
        </form>

        <nav className="ml-auto hidden items-center gap-0.5 md:flex">
          <Link
            href="/explore?category=concert"
            className={linkClass(navActive("concert"))}
          >
            Konserler
          </Link>
          <Link
            href="/explore?category=tour"
            className={linkClass(navActive("tour"))}
          >
            Turlar
          </Link>
          <Link href="/explore" className={linkClass(navActive("all"))}>
            Keşfet
          </Link>
          <Link
            href="/tickets"
            className={linkClass(pathname.startsWith("/tickets"))}
          >
            Biletlerim
          </Link>
          <Link href="/checkout" className={`${linkClass(false)} relative`}>
            Sepet
            {shownCount > 0 ? (
              <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[11px] font-bold text-white">
                {shownCount}
              </span>
            ) : null}
          </Link>

          {!authReady ? (
            <span className="rounded-full px-3 py-2 text-sm text-[var(--muted)]">
              …
            </span>
          ) : userLabel ? (
            <div className="flex items-center gap-1">
              <span
                className="max-w-[10rem] truncate px-2 text-sm font-medium text-[var(--ink)]"
                title={userLabel}
              >
                {userLabel}
              </span>
              <button
                type="button"
                disabled={signingOut}
                onClick={onSignOut}
                className="min-h-11 rounded-full border border-[var(--line)] px-3 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-60"
              >
                {signingOut ? "Çıkış…" : "Çıkış"}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="min-h-11 rounded-full border border-[var(--line)] px-3 py-2 text-sm font-semibold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Giriş
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1 md:hidden">
          <Link
            href="/checkout"
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-sm font-semibold text-[var(--ink)]"
            aria-label={`Sepet${shownCount > 0 ? `, ${shownCount} ürün` : ""}`}
          >
            Sepet
            {shownCount > 0 ? (
              <span className="absolute right-0 top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[11px] font-bold text-white">
                {shownCount}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--ink)]"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="sr-only">{menuOpen ? "Kapat" : "Menü"}</span>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden
            >
              {menuOpen ? (
                <>
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile search — always visible under top bar */}
      <form
        onSubmit={onSearch}
        className="flex gap-2 border-t border-[var(--line)] px-4 py-2 sm:hidden"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ara…"
          enterKeyHint="search"
          className="min-h-11 w-full rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-4 text-base outline-none focus:border-[var(--accent)] focus:bg-[var(--surface)]"
        />
        <button
          type="submit"
          className="min-h-11 shrink-0 rounded-full bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-ink)]"
        >
          Ara
        </button>
      </form>

      <div className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="-mx-0 flex max-w-7xl gap-1 overflow-x-auto overscroll-x-contain px-4 py-2 [scrollbar-width:none] sm:mx-auto sm:px-6 [&::-webkit-scrollbar]:hidden">
          {FEATURED_CITIES.map((city) => (
            <Link
              key={city}
              href={`/explore?city=${encodeURIComponent(city)}`}
              className="inline-flex min-h-9 shrink-0 items-center rounded-full px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
            >
              {city}
            </Link>
          ))}
          <Link
            href="/explore"
            className="inline-flex min-h-9 shrink-0 items-center rounded-full px-3 py-1.5 text-xs font-semibold text-[var(--accent)]"
          >
            Tüm şehirler
          </Link>
        </div>
      </div>

      {menuOpen ? (
        <div
          id={menuId}
          className="fixed inset-0 top-[env(safe-area-inset-top,0px)] z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Ana menü"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Menüyü kapat"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute inset-x-0 top-0 max-h-[min(100dvh,100%)] overflow-y-auto border-b border-[var(--line)] bg-[var(--surface)] pb-[env(safe-area-inset-bottom,0px)] shadow-lg">
            <div className="flex items-center justify-between px-4 py-3">
              <BrandLogo size="sm" />
              <button
                type="button"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--line)]"
                aria-label="Menüyü kapat"
                onClick={() => setMenuOpen(false)}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden
                >
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </svg>
              </button>
            </div>
            <nav className="flex flex-col gap-1 px-3 pb-6">
              <Link
                href="/explore?category=concert"
                className={linkClass(navActive("concert"))}
              >
                Konserler
              </Link>
              <Link
                href="/explore?category=tour"
                className={linkClass(navActive("tour"))}
              >
                Turlar
              </Link>
              <Link href="/explore" className={linkClass(navActive("all"))}>
                Keşfet
              </Link>
              <Link
                href="/tickets"
                className={linkClass(pathname.startsWith("/tickets"))}
              >
                Biletlerim
              </Link>
              <Link href="/checkout" className={linkClass(false)}>
                Sepet{shownCount > 0 ? ` (${shownCount})` : ""}
              </Link>
              <div className="my-2 border-t border-[var(--line)]" />
              {!authReady ? null : userLabel ? (
                <>
                  <p className="px-3 py-1 text-sm text-[var(--muted)]">
                    {userLabel}
                  </p>
                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={onSignOut}
                    className="min-h-11 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-2)] disabled:opacity-60"
                  >
                    {signingOut ? "Çıkış…" : "Çıkış yap"}
                  </button>
                </>
              ) : (
                <Link href="/login" className={linkClass(false)}>
                  Giriş yap
                </Link>
              )}
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}
