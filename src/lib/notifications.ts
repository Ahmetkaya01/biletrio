// path: src/lib/notifications.ts
import "server-only";

import { Resend } from "resend";
import {
  bookingConfirmationHtml,
  bookingConfirmationSubject,
  bookingConfirmationText,
  cancellationNoticeHtml,
  cancellationNoticeSubject,
  cancellationNoticeText,
} from "@/lib/email/templates/booking-emails";

export type BookingConfirmationPayload = {
  to: string;
  bookingId: string;
  ticketCodes: string[];
  amountTry: number;
};

export type CancellationNoticePayload = {
  to: string;
  bookingId: string;
  restoredTickets: number;
  refundAmount: number;
};

function isNotificationsEnabled(): boolean {
  const flag = process.env.NOTIFICATIONS_ENABLED?.trim().toLowerCase();
  if (flag === "false" || flag === "0") return false;
  if (flag === "true" || flag === "1") return true;
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

function getFromAddress(): string {
  return (
    process.env.NOTIFICATION_FROM_EMAIL?.trim() ||
    "Biletrio <onboarding@resend.dev>"
  );
}

function getResendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) return null;
  return new Resend(key);
}

async function sendEmail(options: {
  to: string;
  subject: string;
  text: string;
  html: string;
  kind: string;
}): Promise<void> {
  const to = options.to.trim();
  if (!to) {
    console.warn(`[mail] skip ${options.kind}: empty recipient`);
    return;
  }

  if (!isNotificationsEnabled()) {
    console.info(`[mail:mock] ${options.kind}`, {
      to,
      subject: options.subject,
    });
    return;
  }

  const resend = getResendClient();
  if (!resend) {
    console.info(`[mail:mock] ${options.kind} (no RESEND_API_KEY)`, {
      to,
      subject: options.subject,
    });
    return;
  }

  try {
    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: [to],
      subject: options.subject,
      text: options.text,
      html: options.html,
    });

    if (error) {
      console.error(`[mail] ${options.kind} failed`, error);
      return;
    }

    console.info(`[mail] ${options.kind} sent`, { to });
  } catch (err) {
    console.error(`[mail] ${options.kind} unexpected`, err);
  }
}

/**
 * Transactional e-posta (Resend). Key yoksa mock log.
 * Hata fırlatmaz — checkout/iptal başarısı e-postaya bağlı değildir.
 */
export async function sendBookingConfirmation(
  payload: BookingConfirmationPayload,
): Promise<void> {
  await sendEmail({
    to: payload.to,
    kind: "booking confirmation",
    subject: bookingConfirmationSubject(payload),
    text: bookingConfirmationText(payload),
    html: bookingConfirmationHtml(payload),
  });
}

export async function sendCancellationNotice(
  payload: CancellationNoticePayload,
): Promise<void> {
  await sendEmail({
    to: payload.to,
    kind: "cancellation / refund",
    subject: cancellationNoticeSubject(payload),
    text: cancellationNoticeText(payload),
    html: cancellationNoticeHtml(payload),
  });
}
