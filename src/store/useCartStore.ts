// path: src/store/useCartStore.ts
"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, EventType } from "@/lib/types";

interface CartState {
  items: CartItem[];
  idempotencyKey: string | null;
  addItem: (item: {
    eventId: string;
    slug: string;
    title: string;
    price: number;
    quantity?: number;
    type: EventType;
  }) => void;
  removeItem: (eventId: string) => void;
  setQuantity: (eventId: string, quantity: number) => void;
  clear: () => void;
  getTotal: () => number;
  getItemCount: () => number;
  ensureIdempotencyKey: () => string;
  rotateIdempotencyKey: () => string;
}

function newKey(): string {
  return crypto.randomUUID();
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      idempotencyKey: null,

      addItem: (item) => {
        const quantity = item.quantity ?? 1;
        set((state) => {
          const existing = state.items.find((i) => i.eventId === item.eventId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.eventId === item.eventId
                  ? { ...i, quantity: Math.min(20, i.quantity + quantity) }
                  : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                eventId: item.eventId,
                slug: item.slug,
                title: item.title,
                price: item.price,
                quantity,
                type: item.type,
              },
            ],
          };
        });
      },

      removeItem: (eventId) => {
        set((state) => ({
          items: state.items.filter((i) => i.eventId !== eventId),
        }));
      },

      setQuantity: (eventId, quantity) => {
        if (quantity < 1) {
          get().removeItem(eventId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.eventId === eventId
              ? { ...i, quantity: Math.min(20, quantity) }
              : i,
          ),
        }));
      },

      clear: () => set({ items: [], idempotencyKey: null }),

      getTotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      getItemCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),

      ensureIdempotencyKey: () => {
        const current = get().idempotencyKey;
        if (current) return current;
        const key = newKey();
        set({ idempotencyKey: key });
        return key;
      },

      rotateIdempotencyKey: () => {
        const key = newKey();
        set({ idempotencyKey: key });
        return key;
      },
    }),
    {
      name: "biletrio-cart",
      partialize: (state) => ({
        items: state.items,
        idempotencyKey: state.idempotencyKey,
      }),
    },
  ),
);
