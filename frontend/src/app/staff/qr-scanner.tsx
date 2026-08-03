"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { apiFetch } from "@/lib/api";

const SCANNER_ELEMENT_ID = "qr-reader";
const RESCAN_COOLDOWN_MS = 2500;

export interface ScanResult {
  result: "success" | "duplicate" | "invalid";
  attendeeName?: string;
  checkedInAt?: string;
}

export function QrScanner({
  eventId,
  onResult,
}: {
  eventId: string;
  onResult: (result: ScanResult) => void;
}) {
  const [cameraError, setCameraError] = useState<string | null>(null);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  useEffect(() => {
    const scanner = new Html5Qrcode(SCANNER_ELEMENT_ID);
    let processing = false;
    let stopped = false;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: 250 },
        async (decodedText) => {
          if (processing || stopped) return;
          processing = true;
          const [ticketCode, signedToken] = decodedText.split(".");
          try {
            const result: ScanResult = await apiFetch("/checkins/scan", {
              method: "POST",
              body: JSON.stringify({ eventId, ticketCode, signedToken }),
            });
            onResultRef.current(result);
          } catch {
            onResultRef.current({ result: "invalid" });
          } finally {
            setTimeout(() => {
              processing = false;
            }, RESCAN_COOLDOWN_MS);
          }
        },
        () => {
          // per-frame decode errors are normal while no QR is in view
        },
      )
      .catch((err) => setCameraError(String(err)));

    return () => {
      stopped = true;
      scanner.stop().catch(() => {});
    };
  }, [eventId]);

  return (
    <div>
      <div
        id={SCANNER_ELEMENT_ID}
        className="mx-auto w-full max-w-sm overflow-hidden rounded-lg bg-black"
      />
      {cameraError && (
        <p className="mt-2 text-sm text-destructive">
          Camera unavailable — use manual entry below. ({cameraError})
        </p>
      )}
    </div>
  );
}
