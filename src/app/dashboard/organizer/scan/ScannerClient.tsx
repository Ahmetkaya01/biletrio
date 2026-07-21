// path: src/app/dashboard/organizer/scan/ScannerClient.tsx
"use client";

import { Html5Qrcode } from "html5-qrcode";
import { FormEvent, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import type { ValidateTicketResult } from "@/lib/types";
import { validateTicketAction } from "./actions";

const ERROR_COPY: Record<
  Extract<ValidateTicketResult, { ok: false }>["error"],
  string
> = {
  ALREADY_USED: "Bu bilet daha önce kullanılmış.",
  CANCELLED: "Bilet iptal edilmiş — giriş yok.",
  NOT_FOUND: "Bilet kodu bulunamadı.",
  UNAUTHORIZED: "Bu etkinlik için tarama yetkiniz yok.",
  VALIDATION: "Geçersiz bilet kodu.",
  UNKNOWN: "Doğrulama başarısız. Tekrar deneyin.",
};

type ScanHistoryItem = {
  at: string;
  code: string;
  ok: boolean;
  detail: string;
};

export function ScannerClient() {
  const [manualCode, setManualCode] = useState("");
  const [lastResult, setLastResult] = useState<ValidateTicketResult | null>(
    null,
  );
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const busyRef = useRef(false);
  const readerId = "biletrio-qr-reader";

  async function processCode(rawCode: string) {
    if (busyRef.current) return;
    busyRef.current = true;

    startTransition(async () => {
      try {
        const res = await validateTicketAction({ ticketCode: rawCode });
        setLastResult(res);

        if (res.ok) {
          toast.success("Giriş verildi", {
            description: `${res.ticketCode} · ${res.eventTitle}`,
          });
          setHistory((h) => [
            {
              at: new Date().toLocaleTimeString("tr-TR"),
              code: res.ticketCode,
              ok: true,
              detail: res.eventTitle,
            },
            ...h.slice(0, 19),
          ]);
        } else {
          toast.error(ERROR_COPY[res.error]);
          setHistory((h) => [
            {
              at: new Date().toLocaleTimeString("tr-TR"),
              code: rawCode.toUpperCase(),
              ok: false,
              detail: ERROR_COPY[res.error],
            },
            ...h.slice(0, 19),
          ]);
        }
      } finally {
        // Brief cooldown so continuous camera frames don't double-fire
        window.setTimeout(() => {
          busyRef.current = false;
        }, 1500);
      }
    });
  }

  function onManualSubmit(e: FormEvent) {
    e.preventDefault();
    if (!manualCode.trim()) return;
    void processCode(manualCode.trim());
    setManualCode("");
  }

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;
      if (scanner?.isScanning) {
        void scanner.stop().catch(() => undefined);
      }
      scannerRef.current = null;
    };
  }, []);

  async function startCamera() {
    setCameraError(null);
    try {
      const scanner = new Html5Qrcode(readerId);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 8, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          void processCode(decoded);
        },
        () => undefined,
      );
      setCameraOn(true);
    } catch (err) {
      console.error("[scan] camera", err);
      setCameraError(
        "Kamera açılamadı. İzin verin veya manuel kod girişi kullanın.",
      );
      setCameraOn(false);
      scannerRef.current = null;
    }
  }

  async function stopCamera() {
    const scanner = scannerRef.current;
    if (scanner?.isScanning) {
      await scanner.stop().catch(() => undefined);
    }
    scannerRef.current = null;
    setCameraOn(false);
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
            Kamera tarayıcı
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Bilet QR kodunu çerçeveye hizalayın.
          </p>

          <div
            id={readerId}
            className="mt-4 overflow-hidden rounded-xl bg-black/90 min-h-[240px]"
          />

          <div className="mt-4 flex flex-wrap gap-2">
            {!cameraOn ? (
              <button
                type="button"
                onClick={() => void startCamera()}
                className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-ink)]"
              >
                Kamerayı aç
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void stopCamera()}
                className="rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold"
              >
                Kamerayı kapat
              </button>
            )}
            {isPending ? (
              <span className="self-center text-sm text-[var(--muted)]">
                Doğrulanıyor…
              </span>
            ) : null}
          </div>
          {cameraError ? (
            <p className="mt-3 text-sm text-[var(--danger)]">{cameraError}</p>
          ) : null}
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
            Manuel kod
          </h2>
          <form onSubmit={onManualSubmit} className="mt-4 flex gap-2">
            <input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Bilet kodu"
              className="flex-1 rounded-xl border border-[var(--line)] bg-transparent px-3 py-2.5 font-mono text-sm uppercase outline-none focus:border-[var(--accent)]"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={isPending || !manualCode.trim()}
              className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)] disabled:opacity-50"
            >
              Doğrula
            </button>
          </form>

          {lastResult ? (
            <div
              className={`mt-6 rounded-xl border p-4 ${
                lastResult.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-rose-200 bg-rose-50 text-rose-900"
              }`}
            >
              {lastResult.ok ? (
                <>
                  <p className="text-lg font-bold">Giriş verildi</p>
                  <p className="mt-1 font-mono text-sm">{lastResult.ticketCode}</p>
                  <p className="mt-2 text-sm">{lastResult.eventTitle}</p>
                  <p className="text-sm opacity-80">{lastResult.holderEmail}</p>
                </>
              ) : (
                <>
                  <p className="text-lg font-bold">Reddedildi</p>
                  <p className="mt-1 text-sm">{ERROR_COPY[lastResult.error]}</p>
                </>
              )}
            </div>
          ) : null}
        </section>
      </div>

      <section>
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">
          Son taramalar
        </h2>
        {history.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--muted)]">Henüz tarama yok.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
            {history.map((item) => (
              <li
                key={`${item.at}-${item.code}-${item.detail}`}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <span className="font-mono">{item.code}</span>
                <span className={item.ok ? "text-emerald-700" : "text-rose-700"}>
                  {item.detail}
                </span>
                <span className="text-[var(--muted)]">{item.at}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
