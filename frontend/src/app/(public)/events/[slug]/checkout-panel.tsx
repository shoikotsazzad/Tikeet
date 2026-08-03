"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { apiFetch, ApiError } from "@/lib/api";
import type { EventSummary, CurrentUser } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function CheckoutPanel({ event }: { event: EventSummary }) {
  const [user, setUser] = useState<CurrentUser | null | undefined>(undefined);
  const [ticketTypeId, setTicketTypeId] = useState(
    event.ticketTypes[0]?._id ?? "",
  );
  const [quantity, setQuantity] = useState(1);
  const [trxId, setTrxId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    apiFetch("/auth/me")
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  if (event.ticketTypes.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-sm text-muted-foreground">
          Ticket sales aren&apos;t open yet — check back soon.
        </CardContent>
      </Card>
    );
  }

  if (user === undefined) {
    return (
      <Card>
        <CardContent className="pt-6 text-sm text-muted-foreground">
          Loading…
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="flex flex-col gap-3 pt-6">
          <p className="text-sm text-muted-foreground">
            Log in to book tickets for this event.
          </p>
          <Button
            className="rounded-full"
            nativeButton={false}
            render={<Link href="/login" />}
          >
            Log in to buy tickets
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (user.role !== "customer") {
    return (
      <Card>
        <CardContent className="pt-6 text-sm text-muted-foreground">
          Only customer accounts can purchase tickets.
        </CardContent>
      </Card>
    );
  }

  if (success) {
    return (
      <Card>
        <CardContent className="flex flex-col gap-3 pt-6">
          <p className="text-sm font-medium">Order submitted!</p>
          <p className="text-sm text-muted-foreground">
            We&apos;ll verify your bKash payment and issue your tickets
            shortly. Track it from your account.
          </p>
          <Button
            className="rounded-full"
            nativeButton={false}
            render={<Link href="/account" />}
          >
            View my orders
          </Button>
        </CardContent>
      </Card>
    );
  }

  const selectedType = event.ticketTypes.find((t) => t._id === ticketTypeId);
  const available = selectedType
    ? selectedType.quantity - selectedType.sold
    : 0;
  const total = selectedType ? selectedType.price * quantity : 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch("/orders", {
        method: "POST",
        body: JSON.stringify({
          eventId: event._id,
          ticketTypeId,
          quantity,
          trxId,
        }),
      });
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Something went wrong",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <h2 className="font-heading text-lg font-semibold">Get Tickets</h2>
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ticketType">Ticket Type</Label>
            <Select
              value={ticketTypeId}
              onValueChange={(value) => setTicketTypeId(value ?? "")}
            >
              <SelectTrigger id="ticketType" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {event.ticketTypes.map((t) => {
                  const left = t.quantity - t.sold;
                  return (
                    <SelectItem key={t._id} value={t._id} disabled={left <= 0}>
                      {t.name} —{" "}
                      {t.price === 0 ? "Free" : `৳${t.price.toLocaleString()}`}
                      {left <= 0 ? " (Sold out)" : ""}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              min={1}
              max={Math.max(available, 1)}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              {available} remaining
            </p>
          </div>

          <div className="rounded-lg bg-muted p-3 text-sm">
            <p className="font-medium">Pay via bKash (Merchant)</p>
            <p className="mt-1 text-muted-foreground">
              Send ৳{total.toLocaleString()} to 01700-000000, then enter the
              Transaction ID below.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="trxId">bKash Transaction ID</Label>
            <Input
              id="trxId"
              required
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              placeholder="e.g. 8N7XYZ1234"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            type="submit"
            disabled={submitting || available <= 0}
            className="h-10 rounded-full"
          >
            {submitting ? "Submitting…" : `Pay ৳${total.toLocaleString()}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
