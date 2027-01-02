// path: src/lib/types.ts

export type UserRole = "customer" | "organizer" | "admin";
export type EventType = "concert" | "tour";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type TicketStatus = "valid" | "used" | "cancelled";
export type EventStatus = "draft" | "published" | "cancelled";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
}

export interface ConcertMeta {
  city?: string;
  venue?: string;
  age_limit?: number;
  doors_open?: string;
  category?: string;
  [key: string]: unknown;
}

export interface TourMeta {
  city?: string;
  duration_days?: number;
  meeting_point?: string;
  includes_accommodation?: boolean;
  category?: string;
  difficulty?: string;
  [key: string]: unknown;
}

export type EventMeta = ConcertMeta & TourMeta;

export interface ItineraryDay {
  day: number;
  title: string;
  summary: string;
  items: string[];
}

export interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  type: EventType;
  price: number;
  total_capacity: number;
  remaining_capacity: number;
  meta_data: EventMeta;
  itinerary: ItineraryDay[];
  organizer_id: string;
  status: EventStatus;
  created_at: string;
}

export interface Booking {
  id: string;
  user_id: string;
  total_amount: number;
  payment_status: PaymentStatus;
  idempotency_key: string;
  created_at: string;
}

export interface Ticket {
  id: string;
  booking_id: string;
  event_id: string;
  user_id: string;
  ticket_code: string;
  status: TicketStatus;
  scanned_at: string | null;
  created_at: string;
}

export interface CartItem {
  eventId: string;
  slug: string;
  title: string;
  price: number;
  quantity: number;
  type: EventType;
}

export type PurchaseResult =
  | { ok: true; bookingId: string; ticketCodes: string[] }
  | {
      ok: false;
      error: "OUT_OF_STOCK" | "VALIDATION" | "UNAUTHENTICATED" | "UNKNOWN";
    };

export interface PurchaseRpcRow {
  booking_id: string;
  ticket_codes: string[] | null;
  total_amount: number | string;
  status: string;
}

export type ValidateTicketResult =
  | {
      ok: true;
      ticketId: string;
      ticketCode: string;
      eventTitle: string;
      holderEmail: string;
      scannedAt: string;
    }
  | {
      ok: false;
      error:
        | "ALREADY_USED"
        | "CANCELLED"
        | "NOT_FOUND"
        | "UNAUTHORIZED"
        | "VALIDATION"
        | "UNKNOWN";
    };

export type CancelBookingResult =
  | {
      ok: true;
      bookingId: string;
      restoredTickets: number;
      refundAmount: number;
    }
  | {
      ok: false;
      error:
        | "NOT_FOUND"
        | "UNAUTHORIZED"
        | "VALIDATION"
        | "UNAUTHENTICATED"
        | "UNKNOWN";
    };
