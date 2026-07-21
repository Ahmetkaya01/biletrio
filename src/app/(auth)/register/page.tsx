// path: src/app/(auth)/register/page.tsx
"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction, type AuthActionState } from "../actions";

const initial: AuthActionState = { error: null };

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(registerAction, initial);

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Kayıt</h1>
      <p className="mt-2 text-[var(--muted)]">
        Zaten hesabınız var mı?{" "}
        <Link href="/login" className="text-[var(--accent)] hover:underline">
          Giriş yapın
        </Link>
      </p>

      <form action={formAction} className="mt-8 space-y-4">
        <label className="block text-sm">
          Ad Soyad
          <input
            name="fullName"
            type="text"
            autoComplete="name"
            className="mt-1 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 outline-none focus:border-[var(--accent)]"
          />
        </label>
        <label className="block text-sm">
          E-posta
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-1 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 outline-none focus:border-[var(--accent)]"
          />
        </label>
        <label className="block text-sm">
          Şifre
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="mt-1 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5 outline-none focus:border-[var(--accent)]"
          />
        </label>
        {state.error ? (
          <p className="text-sm text-[var(--danger)]">{state.error}</p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 font-medium text-[var(--accent-ink)] disabled:opacity-60"
        >
          {pending ? "Kaydediliyor…" : "Hesap Oluştur"}
        </button>
      </form>
    </div>
  );
}
