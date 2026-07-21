// path: src/components/AddToCartCard.tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { EventType } from "@/lib/types";
import { useCartStore } from "@/store/useCartStore";

interface AddToCartCardProps {
  eventId: string;
  slug: string;
  title: string;
  price: number;
  type: EventType;
  remainingCapacity: number;
}

export function AddToCartCard({
  eventId,
  slug,
  title,
  price,
  type,
  remainingCapacity,
}: AddToCartCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [isPending, startTransition] = useTransition();
  const addItem = useCartStore((s) => s.addItem);
  const router = useRouter();

  const soldOut = remainingCapacity <= 0;
  const maxQty = Math.min(20, remainingCapacity);

  function handleAdd() {
    if (soldOut) return;
    addItem({ eventId, slug, title, price, type, quantity });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  function handleBuy() {
    if (soldOut) return;
    addItem({ eventId, slug, title, price, type, quantity });
    startTransition(() => {
      router.push("/checkout");
    });
  }

  return (
    <aside className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_20px_50px_-30px_rgba(12,48,42,0.45)]">
      <p className="text-sm uppercase tracking-[0.14em] text-[var(--muted)]">
        Bilet
      </p>
      <p className="mt-2 font-[family-name:var(--font-display)] text-3xl text-[var(--ink)]">
        {price.toLocaleString("tr-TR", {
          style: "currency",
          currency: "TRY",
          maximumFractionDigits: 0,
        })}
      </p>
      <p className="mt-1 text-sm text-[var(--muted)]">
        {soldOut
          ? "Tükendi"
          : `${remainingCapacity} bilet kaldı`}
      </p>

      <label className="mt-6 block text-sm text-[var(--muted)]">
        Adet
        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            disabled={soldOut || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="h-10 w-10 rounded-lg border border-[var(--line)] disabled:opacity-40"
            aria-label="Azalt"
          >
            −
          </button>
          <span className="min-w-8 text-center text-lg font-medium tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            disabled={soldOut || quantity >= maxQty}
            onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
            className="h-10 w-10 rounded-lg border border-[var(--line)] disabled:opacity-40"
            aria-label="Artır"
          >
            +
          </button>
        </div>
      </label>

      <div className="mt-6 flex flex-col gap-3">
        <button
          type="button"
          disabled={soldOut || isPending}
          onClick={handleBuy}
          className="rounded-xl bg-[var(--accent)] px-4 py-3 font-medium text-[var(--accent-ink)] transition hover:brightness-110 disabled:opacity-50"
        >
          Bilet Al
        </button>
        <button
          type="button"
          disabled={soldOut}
          onClick={handleAdd}
          className="rounded-xl border border-[var(--line)] px-4 py-3 font-medium text-[var(--ink)] transition hover:bg-[var(--surface-2)] disabled:opacity-50"
        >
          {added ? "Sepete eklendi ✓" : "Sepete Ekle"}
        </button>
      </div>
    </aside>
  );
}
