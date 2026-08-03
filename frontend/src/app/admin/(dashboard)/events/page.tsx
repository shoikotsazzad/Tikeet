"use client";

import { useEffect, useState } from "react";
import { apiFetch, resolveImageUrl } from "@/lib/api";
import { formatEventDate } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface PendingEvent {
  _id: string;
  title: string;
  category: string;
  venue: string;
  startDate: string;
  endDate?: string;
  bannerImage?: string;
  organization: { _id: string; name: string };
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<PendingEvent[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setEvents(await apiFetch("/events/pending"));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleReview(id: string, approve: boolean) {
    setBusyId(id);
    try {
      const reason = approve
        ? undefined
        : (window.prompt("Rejection reason (optional):") ?? undefined);
      await apiFetch(`/events/${id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ approve, reason }),
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (events === null) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Pending Event Submissions</h2>
      {events.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          No events waiting on review.
        </p>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {events.map((event) => (
            <Card key={event._id}>
              <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
                    {event.bannerImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={resolveImageUrl(event.bannerImage)}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{event.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {event.organization.name} · {event.category}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatEventDate(event)} · {event.venue}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="rounded-full"
                    disabled={busyId === event._id}
                    onClick={() => handleReview(event._id, true)}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    disabled={busyId === event._id}
                    onClick={() => handleReview(event._id, false)}
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
