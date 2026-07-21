// path: src/lib/payments/mock.ts
import "server-only";

export type MockPaymentInput = {
  userId: string;
  amountTry: number;
  idempotencyKey: string;
};

export type MockPaymentResult =
  | { approved: true; providerRef: string }
  | { approved: false; reason: "DECLINED" | "TIMEOUT" };

/**
 * Mock banka onayı — gerçek Stripe/Iyzico Charge ile değiştirilecek.
 *
 * TODO (sizin kararınız): onay politikasını burada tanımlayın.
 * Trade-off örnekleri:
 * - Her zaman onayla → mutlu yol testi kolay, hata yolları test edilmez
 * - Tutara göre reddet (ör. amountTry > 10000) → limit senaryolarını doğrular
 * - Nadir rastgele red → chaos testi; flaky UX
 */
export async function authorizeMockPayment(
  input: MockPaymentInput,
): Promise<MockPaymentResult> {
  // Simüle banka gecikmesi (~2 sn)
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // --- LEARNING: implement approval policy below (5–10 lines) ---
  // Şimdilik güvenli varsayılan: her zaman onayla.
  // Kendi politikanızı yazmak için aşağıdaki return'ü değiştirin.
  void input;
  return {
    approved: true,
    providerRef: `mock_${input.idempotencyKey.slice(0, 8)}`,
  };
}
