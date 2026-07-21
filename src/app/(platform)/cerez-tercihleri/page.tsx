// path: src/app/(platform)/cerez-tercihleri/page.tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Prefs = {
  functional: boolean;
  analytics: boolean;
};

const STORAGE_KEY = "biletrio_cookie_prefs";

const DEFAULTS: Prefs = {
  functional: true,
  analytics: false,
};

export default function CerezTercihleriPage() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setPrefs({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch {
      // ignore
    }
  }, []);

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
        Gizlilik
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
        Çerez Tercihleri
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        Zorunlu çerezler her zaman açıktır. Diğerlerini aşağıdan yönetebilirsin.{" "}
        <Link
          href="/legal/cerez-politikasi"
          className="font-semibold text-[var(--accent)]"
        >
          Çerez Politikası
        </Link>
      </p>

      <div className="mt-8 space-y-4">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-[var(--ink)]">Zorunlu</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Oturum, güvenlik ve sepet için gerekli.
              </p>
            </div>
            <span className="rounded-lg bg-[var(--surface-2)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)]">
              Her zaman açık
            </span>
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div>
            <p className="font-semibold text-[var(--ink)]">İşlevsel</p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Dil ve arayüz tercihlerini hatırlar.
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.functional}
            onChange={(e) =>
              setPrefs((p) => ({ ...p, functional: e.target.checked }))
            }
            className="h-5 w-5 accent-[var(--accent)]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div>
            <p className="font-semibold text-[var(--ink)]">Analitik</p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Site performansını anonim ölçmek için kullanılır.
            </p>
          </div>
          <input
            type="checkbox"
            checked={prefs.analytics}
            onChange={(e) =>
              setPrefs((p) => ({ ...p, analytics: e.target.checked }))
            }
            className="h-5 w-5 accent-[var(--accent)]"
          />
        </label>
      </div>

      <button
        type="button"
        onClick={save}
        className="mt-6 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-white"
      >
        {saved ? "Kaydedildi" : "Tercihleri kaydet"}
      </button>
    </div>
  );
}
