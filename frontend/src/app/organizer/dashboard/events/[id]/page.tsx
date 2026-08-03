"use client";

import { use, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { EventSummary } from "@/lib/types";
import { EventForm } from "../../_components/event-form";
import { AttendeesList } from "../../_components/attendees-list";
import { StatusBadge } from "@/components/StatusBadge";

export default function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [event, setEvent] = useState<EventSummary | null | undefined>(
    undefined,
  );

  useEffect(() => {
    apiFetch("/events/mine").then((events: EventSummary[]) => {
      setEvent(events.find((e) => e._id === id) ?? null);
    });
  }, [id]);

  if (event === undefined) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }
  if (event === null) {
    return <p className="text-sm text-destructive">Event not found.</p>;
  }

  return (
    <div className="flex flex-col gap-10">
      <div>
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">Edit Event</h2>
          <StatusBadge status={event.status} />
        </div>
        {event.status === "rejected" && event.rejectionReason && (
          <p className="mt-2 text-sm text-destructive">
            Rejected: {event.rejectionReason}
          </p>
        )}
        <div className="mt-6">
          <EventForm mode="edit" initialEvent={event} />
        </div>
      </div>
      <AttendeesList eventId={event._id} />
    </div>
  );
}
