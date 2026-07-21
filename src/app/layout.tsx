// path: src/app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { ToasterProvider } from "@/components/ToasterProvider";
import "./globals.css";

const display = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const body = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Biletrio — Şehrindeki etkinlikleri keşfet",
    template: "%s · Biletrio",
  },
  description:
    "Konser ve tur organizasyonları için bilet satış platformu. Türünü seç, etkinlikleri keşfet.",
  appleWebApp: {
    capable: true,
    title: "Biletrio",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body
        className={`${display.variable} ${body.variable} min-h-screen antialiased`}
      >
        <Suspense fallback={<header className="h-[65px] border-b border-[var(--line)]" />}>
          <Navbar />
        </Suspense>
        <main className="min-h-[60vh]">{children}</main>
        <SiteFooter />
        <ToasterProvider />
      </body>
    </html>
  );
}
