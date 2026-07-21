// path: src/lib/validation.ts
import { z } from "zod";

export const cartItemSchema = z.object({
  eventId: z.string().uuid(),
  slug: z.string().min(1).max(200),
  title: z.string().min(1).max(300),
  price: z.number().nonnegative(),
  quantity: z.number().int().min(1).max(20),
  type: z.enum(["concert", "tour"]),
});

export const checkoutInputSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(10),
  idempotencyKey: z.string().uuid(),
});

export type CheckoutInput = z.infer<typeof checkoutInputSchema>;

export const eventFormSchema = z.object({
  title: z.string().min(3).max(200),
  slug: z
    .string()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be kebab-case"),
  description: z.string().min(10).max(5000),
  type: z.enum(["concert", "tour"]),
  price: z.number().nonnegative(),
  totalCapacity: z.number().int().positive(),
  city: z.string().min(2).max(100),
  venue: z.string().max(200).optional(),
  ageLimit: z.number().int().min(0).max(99).optional(),
});

export type EventFormInput = z.infer<typeof eventFormSchema>;

export const authCredentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(120).optional(),
});

export const ticketCodeSchema = z.object({
  ticketCode: z
    .string()
    .trim()
    .min(4)
    .max(64)
    .transform((v) => v.toUpperCase()),
});

export const cancelBookingSchema = z.object({
  bookingId: z.string().uuid(),
});
