"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import type { EventSummary } from "@/lib/types";
import { formatEventDate, formatPriceRange } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";

export default function OrganizerOverviewPage() {
  const [events, setEvents] = useState<EventSummary[] | null>(null);

  useEffect(() => {
    apiFetch("/events/mine").then(setEvents);
  }, []);

  if (events === null) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (events.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-10 text-center">
        <p className="text-muted-foreground">
          You haven&apos;t created any events yet.
        </p>
        <Link
          href="/organizer/dashboard/events/new"
          className="mt-2 inline-block font-medium text-primary hover:underline"
        >
          Create your first event
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {events.map((event) => {
        const soldTotal = event.ticketTypes.reduce((n, t) => n + t.sold, 0);
        const capacityTotal = event.ticketTypes.reduce(
          (n, t) => n + t.quantity,
          0,
        );
        return (
          <Link key={event._id} href={`/organizer/dashboard/events/${event._id}`}>
            <Card className="transition-shadow hover:shadow-md">
              <CardContent className="flex flex-col gap-2 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{event.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatEventDate(event)} · {event.venue}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {soldTotal} / {capacityTotal} tickets sold ·{" "}
                    {formatPriceRange(event)}
                  </p>
                </div>
                <StatusBadge status={event.status} />
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
