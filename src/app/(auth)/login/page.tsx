// path: src/app/(auth)/login/page.tsx
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState } from "react";
import { loginAction, type AuthActionState } from "../actions";

const initial: AuthActionState = { error: null };

function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/explore";
  const [state, formAction, pending] = useActionState(loginAction, initial);

  return (
    <>
      <h1 className="font-[family-name:var(--font-display)] text-4xl">Giriş</h1>
      <p className="mt-2 text-[var(--muted)]">
        Hesabınız yok mu?{" "}
        <Link href="/register" className="text-[var(--accent)] hover:underline">
          Kayıt olun
        </Link>
      </p>

      <form action={formAction} className="mt-8 space-y-4">
        <input type="hidden" name="next" value={next} />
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
            autoComplete="current-password"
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
          {pending ? "Giriş yapılıyor…" : "Giriş Yap"}
        </button>
      </form>
    </>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <Suspense fallback={<p className="text-[var(--muted)]">Yükleniyor…</p>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
