"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QrScanner, type ScanResult } from "./qr-scanner";

interface AssignedEvent {
  _id: string;
  title: string;
  venue: string;
}

interface CheckinLogEntry {
  _id: string;
  ticketCode: string;
  result: "success" | "duplicate" | "invalid";
  createdAt: string;
}

const RESULT_STYLES: Record<
  ScanResult["result"],
  { icon: typeof CheckCircle2; className: string; label: string }
> = {
  success: {
    icon: CheckCircle2,
    className: "bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
    label: "Checked in",
  },
  duplicate: {
    icon: AlertTriangle,
    className: "bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
    label: "Already checked in",
  },
  invalid: {
    icon: XCircle,
    className: "bg-red-50 text-red-800 dark:bg-red-900/30 dark:text-red-300",
    label: "Invalid ticket",
  },
};

export function StaffScannerView({
  assignedEvents,
}: {
  assignedEvents: AssignedEvent[];
}) {
  const [eventId, setEventId] = useState(assignedEvents[0]?._id ?? "");
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [manualLoading, setManualLoading] = useState(false);
  const [history, setHistory] = useState<CheckinLogEntry[] | null>(null);

  async function loadHistory(id: string) {
    const data = await apiFetch(`/checkins?eventId=${id}`);
    setHistory(data);
  }

  useEffect(() => {
    if (eventId) loadHistory(eventId);
  }, [eventId]);

  function handleScanResult(result: ScanResult) {
    setLastResult(result);
    if (eventId) loadHistory(eventId);
  }

  async function handleManualSubmit(e: FormEvent) {
    e.preventDefault();
    if (!manualCode.trim()) return;
    setManualLoading(true);
    try {
      const result: ScanResult = await apiFetch("/checkins/scan-manual", {
        method: "POST",
        body: JSON.stringify({ eventId, ticketCode: manualCode.trim() }),
      });
      setLastResult(result);
      setManualCode("");
      if (eventId) loadHistory(eventId);
    } finally {
      setManualLoading(false);
    }
  }

  if (assignedEvents.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          No events assigned
        </h1>
        <p className="mt-2 text-muted-foreground">
          Ask your organizer to assign you to an event before you can scan
          tickets.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10 sm:px-10">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        Staff Scanner
      </h1>

      <div className="mt-4 flex flex-col gap-1.5">
        <Label htmlFor="event">Scanning for</Label>
        <Select value={eventId} onValueChange={(v) => setEventId(v ?? "")}>
          <SelectTrigger id="event" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {assignedEvents.map((e) => (
              <SelectItem key={e._id} value={e._id}>
                {e.title} — {e.venue}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {lastResult && (
        <div
          className={`mt-6 flex items-center gap-3 rounded-lg p-4 ${RESULT_STYLES[lastResult.result].className}`}
        >
          {(() => {
            const Icon = RESULT_STYLES[lastResult.result].icon;
            return <Icon className="size-6 shrink-0" />;
          })()}
          <div>
            <p className="font-medium">
              {RESULT_STYLES[lastResult.result].label}
            </p>
            {lastResult.attendeeName && (
              <p className="text-sm">{lastResult.attendeeName}</p>
            )}
          </div>
        </div>
      )}

      <Card className="mt-6">
        <CardContent className="pt-6">
          <h2 className="font-heading text-lg font-semibold">Scan QR Code</h2>
          <div className="mt-4">
            {eventId && (
              <QrScanner eventId={eventId} onResult={handleScanResult} />
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardContent className="pt-6">
          <h2 className="font-heading text-lg font-semibold">
            Manual Entry
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Camera not working? Type the ticket code from the attendee&apos;s
            screen or printout.
          </p>
          <form
            onSubmit={handleManualSubmit}
            className="mt-4 flex flex-col gap-2 sm:flex-row"
          >
            <Input
              placeholder="e.g. DT2CRHACBW"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.toUpperCase())}
            />
            <Button
              type="submit"
              disabled={manualLoading}
              className="rounded-full sm:w-auto"
            >
              {manualLoading ? "Checking…" : "Check in"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-8">
        <h2 className="font-heading text-lg font-semibold">
          Check-in History
        </h2>
        {history === null ? (
          <p className="mt-3 text-sm text-muted-foreground">Loading…</p>
        ) : history.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No scans yet for this event.
          </p>
        ) : (
          <div className="mt-3 flex flex-col gap-1.5">
            {history.map((entry) => (
              <div
                key={entry._id}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
              >
                <span className="font-mono text-xs">{entry.ticketCode}</span>
                <span className="text-muted-foreground">
                  {new Date(entry.createdAt).toLocaleTimeString()}
                </span>
                <span
                  className={
                    entry.result === "success"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : entry.result === "duplicate"
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-red-700 dark:text-red-400"
                  }
                >
                  {entry.result}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
