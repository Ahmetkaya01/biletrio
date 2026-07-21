// path: src/app/(platform)/checkout/CheckoutClient.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import type { PurchaseResult } from "@/lib/types";
import { useCartStore } from "@/store/useCartStore";
import { checkoutAction } from "./actions";

const ERROR_COPY: Record<
  Exclude<PurchaseResult, { ok: true }>["error"],
  string
> = {
  OUT_OF_STOCK: "Stok tükendi. Sepeti güncelleyin.",
  VALIDATION: "Sepet verisi geçersiz.",
  UNAUTHENTICATED: "Satın almak için giriş yapmalısınız.",
  UNKNOWN: "Ödeme başarısız veya kart reddedildi. Tekrar deneyin.",
};

export function CheckoutClient() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const getTotal = useCartStore((s) => s.getTotal);
  const clear = useCartStore((s) => s.clear);
  const removeItem = useCartStore((s) => s.removeItem);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const ensureIdempotencyKey = useCartStore((s) => s.ensureIdempotencyKey);
  const rotateIdempotencyKey = useCartStore((s) => s.rotateIdempotencyKey);

  const [result, setResult] = useState<PurchaseResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function pay() {
    const idempotencyKey = ensureIdempotencyKey();
    const toastId = toast.loading("Banka onayı bekleniyor…");

    startTransition(async () => {
      const res = await checkoutAction({ items, idempotencyKey });
      setResult(res);

      if (res.ok) {
        toast.success("Ödeme onaylandı", {
          id: toastId,
          description: `${res.ticketCodes.length} bilet · Biletlerim sayfasında`,
        });
        clear();
        rotateIdempotencyKey();
      } else {
        toast.error(ERROR_COPY[res.error], { id: toastId });
        if (res.error === "UNAUTHENTICATED") {
          router.push("/login?next=/checkout");
        }
      }
    });
  }

  if (result?.ok) {
    return (
      <div className="mt-10 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
        <h2 className="font-[family-name:var(--font-display)] text-2xl text-[var(--accent)]">
          Ödeme başarılı
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Booking: <code className="text-[var(--ink)]">{result.bookingId}</code>
        </p>
        <ul className="mt-4 space-y-1 text-sm">
          {result.ticketCodes.map((code) => (
            <li key={code} className="font-mono">
              {code}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-4">
          <Link
            href="/tickets"
            className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)]"
          >
            Biletlerim
          </Link>
          <Link
            href="/explore"
            className="self-center text-sm text-[var(--accent)] hover:underline"
          >
            Keşfet’e dön →
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-10 text-[var(--muted)]">
        Sepetiniz boş.{" "}
        <Link href="/explore" className="text-[var(--accent)] hover:underline">
          Etkinliklere göz atın
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 space-y-6">
      <ul className="divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
        {items.map((item) => (
          <li
            key={item.eventId}
            className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
          >
            <div>
              <p className="font-medium">{item.title}</p>
              <p className="text-sm text-[var(--muted)]">
                {item.price.toLocaleString("tr-TR", {
                  style: "currency",
                  currency: "TRY",
                  maximumFractionDigits: 0,
                })}{" "}
                × {item.quantity}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="h-8 w-8 rounded border border-[var(--line)]"
                onClick={() => setQuantity(item.eventId, item.quantity - 1)}
                aria-label="Azalt"
              >
                −
              </button>
              <span className="w-6 text-center tabular-nums">{item.quantity}</span>
              <button
                type="button"
                className="h-8 w-8 rounded border border-[var(--line)]"
                onClick={() => setQuantity(item.eventId, item.quantity + 1)}
                aria-label="Artır"
              >
                +
              </button>
              <button
                type="button"
                className="ml-2 text-sm text-[var(--danger)]"
                onClick={() => removeItem(item.eventId)}
              >
                Kaldır
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg font-medium">
          Toplam:{" "}
          {getTotal().toLocaleString("tr-TR", {
            style: "currency",
            currency: "TRY",
            maximumFractionDigits: 0,
          })}
        </p>
        <button
          type="button"
          disabled={isPending}
          onClick={pay}
          className="inline-flex min-w-[10rem] items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-medium text-[var(--accent-ink)] disabled:opacity-60"
        >
          {isPending ? (
            <>
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                aria-hidden
              />
              Onaylanıyor…
            </>
          ) : (
            "Mock Ödeme Yap"
          )}
        </button>
      </div>
    </div>
  );
}
