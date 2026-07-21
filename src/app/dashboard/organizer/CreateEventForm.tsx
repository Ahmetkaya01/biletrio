// path: src/app/dashboard/organizer/CreateEventForm.tsx
"use client";

import { useActionState } from "react";
import {
  createEventAction,
  type CreateEventState,
} from "./actions";

const initial: CreateEventState = { error: null, ok: false };

export function CreateEventForm() {
  const [state, formAction, pending] = useActionState(
    createEventAction,
    initial,
  );

  return (
    <form
      action={formAction}
      className="mt-4 grid gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:grid-cols-2"
    >
      <label className="block text-sm sm:col-span-2">
        Başlık
        <input
          name="title"
          required
          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 outline-none focus:border-[var(--accent)]"
        />
      </label>
      <label className="block text-sm">
        Slug
        <input
          name="slug"
          required
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          placeholder="ornek-etkinlik"
          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 outline-none focus:border-[var(--accent)]"
        />
      </label>
      <label className="block text-sm">
        Tip
        <select
          name="type"
          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 outline-none focus:border-[var(--accent)]"
        >
          <option value="concert">Konser</option>
          <option value="tour">Tur</option>
        </select>
      </label>
      <label className="block text-sm sm:col-span-2">
        Açıklama
        <textarea
          name="description"
          required
          rows={3}
          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 outline-none focus:border-[var(--accent)]"
        />
      </label>
      <label className="block text-sm">
        Fiyat (TRY)
        <input
          name="price"
          type="number"
          min={0}
          step="1"
          required
          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 outline-none focus:border-[var(--accent)]"
        />
      </label>
      <label className="block text-sm">
        Kapasite
        <input
          name="totalCapacity"
          type="number"
          min={1}
          required
          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 outline-none focus:border-[var(--accent)]"
        />
      </label>
      <label className="block text-sm">
        Şehir
        <input
          name="city"
          required
          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 outline-none focus:border-[var(--accent)]"
        />
      </label>
      <label className="block text-sm">
        Mekan / Buluşma
        <input
          name="venue"
          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 outline-none focus:border-[var(--accent)]"
        />
      </label>
      <label className="block text-sm">
        Yaş sınırı (konser)
        <input
          name="ageLimit"
          type="number"
          min={0}
          max={99}
          placeholder="18"
          className="mt-1 w-full rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 outline-none focus:border-[var(--accent)]"
        />
      </label>

      <div className="sm:col-span-2">
        {state.error ? (
          <p className="mb-3 text-sm text-[var(--danger)]">{state.error}</p>
        ) : null}
        {state.ok ? (
          <p className="mb-3 text-sm text-[var(--accent)]">Etkinlik oluşturuldu.</p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-[var(--accent)] px-5 py-2.5 font-medium text-[var(--accent-ink)] disabled:opacity-60"
        >
          {pending ? "Kaydediliyor…" : "Etkinlik Oluştur"}
        </button>
      </div>
    </form>
  );
}
