// path: src/components/ToasterProvider.tsx
"use client";

import { Toaster } from "sonner";

export function ToasterProvider() {
  return (
    <Toaster
      richColors
      position="top-center"
      closeButton
      toastOptions={{
        className: "font-[family-name:var(--font-body)]",
      }}
    />
  );
}
