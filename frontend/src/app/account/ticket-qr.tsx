"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";

export function TicketQr({ ticketCode }: { ticketCode: string }) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (qrDataUrl) {
      setQrDataUrl(null);
      return;
    }
    setLoading(true);
    try {
      const result = await apiFetch(`/tickets/${ticketCode}/qr`);
      setQrDataUrl(result.qrDataUrl);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="rounded-full"
        onClick={toggle}
        disabled={loading}
      >
        {qrDataUrl ? "Hide QR" : loading ? "Loading…" : "Show QR"}
      </Button>
      {qrDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qrDataUrl} alt="Ticket QR code" className="size-32" />
      )}
    </div>
  );
}
