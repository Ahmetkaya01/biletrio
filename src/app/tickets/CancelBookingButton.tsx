// path: src/app/tickets/CancelBookingButton.tsx
"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { cancelBookingAction } from "./actions";

interface CancelBookingButtonProps {
  bookingId: string;
  disabled?: boolean;
}

export function CancelBookingButton({
  bookingId,
  disabled,
}: CancelBookingButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function onCancel() {
    if (
      !window.confirm(
        "Bu rezervasyonu iptal etmek istiyor musunuz? Biletler geçersiz olur ve stok geri açılır.",
      )
    ) {
      return;
    }

    startTransition(async () => {
      const res = await cancelBookingAction({ bookingId });
      if (res.ok) {
        toast.success("İptal tamamlandı", {
          description: `${res.restoredTickets} bilet iptal · stok geri yüklendi`,
        });
        router.refresh();
      } else if (res.error === "UNAUTHENTICATED") {
        toast.error("Giriş gerekli");
      } else {
        toast.error("İptal başarısız", {
          description: "Yetki veya durum uygun değil olabilir.",
        });
      }
    });
  }

  return (
    <button
      type="button"
      disabled={disabled || isPending}
      onClick={onCancel}
      className="rounded-lg border border-[var(--danger)]/40 px-3 py-1.5 text-sm font-medium text-[var(--danger)] hover:bg-rose-50 disabled:opacity-50"
    >
      {isPending ? "İptal ediliyor…" : "İptal et"}
    </button>
  );
}
