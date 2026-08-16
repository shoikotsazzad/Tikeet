"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { EventSummary } from "@/lib/types";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AttendeesList } from "../_components/attendees-list";

export default function AttendeesPage() {
  const [events, setEvents] = useState<EventSummary[] | null>(null);
  const [eventId, setEventId] = useState("");

  useEffect(() => {
    apiFetch("/events/mine").then((data: EventSummary[]) => {
      setEvents(data);
      if (data.length > 0) setEventId(data[0]._id);
    });
  }, []);

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        Attendees
      </h1>

      {events === null ? (
        <Skeleton className="mt-6 h-24 w-full" />
      ) : events.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Create an event first to see its attendees here.
        </p>
      ) : (
        <>
          <div className="mt-6 flex flex-col gap-1.5 sm:max-w-sm">
            <Label htmlFor="event">Event</Label>
            <Select value={eventId} onValueChange={(v) => setEventId(v ?? "")}>
              <SelectTrigger id="event" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {events.map((e) => (
                  <SelectItem key={e._id} value={e._id}>
                    {e.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-6">
            {eventId && <AttendeesList eventId={eventId} />}
          </div>
        </>
      )}
    </div>
  );
}
