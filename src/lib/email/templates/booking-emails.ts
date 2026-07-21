// path: src/lib/email/templates/booking-emails.ts

export type BookingConfirmationEmailInput = {
  bookingId: string;
  ticketCodes: string[];
  amountTry: number;
};

export type CancellationNoticeEmailInput = {
  bookingId: string;
  restoredTickets: number;
  refundAmount: number;
};

function formatTry(amount: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(amount);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function bookingConfirmationSubject(
  input: BookingConfirmationEmailInput,
): string {
  return `Biletrio — Rezervasyon onaylandı (${input.ticketCodes.length} bilet)`;
}

export function bookingConfirmationText(
  input: BookingConfirmationEmailInput,
): string {
  const codes =
    input.ticketCodes.length > 0
      ? input.ticketCodes.map((c) => `  - ${c}`).join("\n")
      : "  (kod yok)";

  return [
    "Biletrio rezervasyon onayınız",
    "",
    `Rezervasyon no: ${input.bookingId}`,
    `Toplam: ${formatTry(input.amountTry)}`,
    "",
    "Bilet kodlarınız:",
    codes,
    "",
    "Biletlerinizi hesabınızdaki Biletlerim sayfasından görüntüleyebilirsiniz.",
    "",
    "— Biletrio",
  ].join("\n");
}

export function bookingConfirmationHtml(
  input: BookingConfirmationEmailInput,
): string {
  const codesList =
    input.ticketCodes.length > 0
      ? input.ticketCodes
          .map(
            (c) =>
              `<li style="font-family:ui-monospace,monospace;letter-spacing:0.04em">${escapeHtml(c)}</li>`,
          )
          .join("")
      : "<li>(kod yok)</li>";

  return `<!DOCTYPE html>
<html lang="tr">
<body style="margin:0;padding:24px;background:#f6f6f4;font-family:system-ui,-apple-system,sans-serif;color:#1a1a1a">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden">
    <tr>
      <td style="padding:28px 28px 8px">
        <p style="margin:0 0 4px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#6b6b6b">Biletrio</p>
        <h1 style="margin:0;font-size:22px;font-weight:600">Rezervasyonunuz onaylandı</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:8px 28px 24px">
        <p style="margin:0 0 12px;font-size:15px;line-height:1.5">Ödemeniz alındı. Bilet kodlarınız aşağıdadır.</p>
        <p style="margin:0 0 4px;font-size:13px;color:#6b6b6b">Rezervasyon no</p>
        <p style="margin:0 0 16px;font-family:ui-monospace,monospace;font-size:14px">${escapeHtml(input.bookingId)}</p>
        <p style="margin:0 0 4px;font-size:13px;color:#6b6b6b">Toplam</p>
        <p style="margin:0 0 20px;font-size:18px;font-weight:600">${escapeHtml(formatTry(input.amountTry))}</p>
        <p style="margin:0 0 8px;font-size:13px;color:#6b6b6b">Bilet kodları</p>
        <ul style="margin:0;padding-left:20px;font-size:14px;line-height:1.8">${codesList}</ul>
      </td>
    </tr>
    <tr>
      <td style="padding:0 28px 28px">
        <p style="margin:0;font-size:13px;color:#6b6b6b;line-height:1.5">Biletlerinizi hesabınızdaki Biletlerim sayfasından görüntüleyebilirsiniz.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function cancellationNoticeSubject(
  input: CancellationNoticeEmailInput,
): string {
  return `Biletrio — Rezervasyon iptal edildi (${input.bookingId.slice(0, 8)}…)`;
}

export function cancellationNoticeText(
  input: CancellationNoticeEmailInput,
): string {
  return [
    "Biletrio rezervasyon iptali",
    "",
    `Rezervasyon no: ${input.bookingId}`,
    `İade edilen bilet sayısı: ${input.restoredTickets}`,
    `İade tutarı: ${formatTry(input.refundAmount)}`,
    "",
    "İade tutarı ödeme yönteminize göre birkaç iş günü içinde yansır (mock ödeme ortamında anında).",
    "",
    "— Biletrio",
  ].join("\n");
}

export function cancellationNoticeHtml(
  input: CancellationNoticeEmailInput,
): string {
  return `<!DOCTYPE html>
<html lang="tr">
<body style="margin:0;padding:24px;background:#f6f6f4;font-family:system-ui,-apple-system,sans-serif;color:#1a1a1a">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden">
    <tr>
      <td style="padding:28px 28px 8px">
        <p style="margin:0 0 4px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#6b6b6b">Biletrio</p>
        <h1 style="margin:0;font-size:22px;font-weight:600">Rezervasyon iptal edildi</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:8px 28px 24px">
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5">İptal talebiniz işlendi. Özet aşağıdadır.</p>
        <p style="margin:0 0 4px;font-size:13px;color:#6b6b6b">Rezervasyon no</p>
        <p style="margin:0 0 16px;font-family:ui-monospace,monospace;font-size:14px">${escapeHtml(input.bookingId)}</p>
        <p style="margin:0 0 4px;font-size:13px;color:#6b6b6b">İade edilen bilet</p>
        <p style="margin:0 0 16px;font-size:16px">${input.restoredTickets}</p>
        <p style="margin:0 0 4px;font-size:13px;color:#6b6b6b">İade tutarı</p>
        <p style="margin:0;font-size:18px;font-weight:600">${escapeHtml(formatTry(input.refundAmount))}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:0 28px 28px">
        <p style="margin:0;font-size:13px;color:#6b6b6b;line-height:1.5">İade tutarı ödeme yönteminize göre birkaç iş günü içinde yansır.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
