// path: src/app/(platform)/checkout/page.tsx
import { CheckoutClient } from "./CheckoutClient";

export const metadata = {
  title: "Ödeme",
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--ink)]">
        Ödeme
      </h1>
      <p className="mt-2 text-[var(--muted)]">
        Ödeme şu an mock (simülasyon). Gerçek banka / Stripe / Iyzico
        entegrasyonu için mimari hazır.
      </p>
      <CheckoutClient />
    </div>
  );
}
