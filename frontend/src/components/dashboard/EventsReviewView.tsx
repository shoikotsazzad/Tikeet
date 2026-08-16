"use client";

import { useEffect, useState } from "react";
import { apiFetch, resolveImageUrl } from "@/lib/api";
import { formatEventDate } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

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

export function EventsReviewView() {
  const { toast } = useToast();
  const [events, setEvents] = useState<PendingEvent[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<PendingEvent | null>(null);
  const [reason, setReason] = useState("");

  async function load() {
    setEvents(await apiFetch("/events/pending"));
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(event: PendingEvent) {
    setBusyId(event._id);
    try {
      await apiFetch(`/events/${event._id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ approve: true }),
      });
      toast({
        title: "Event approved",
        description: event.title,
        variant: "success",
      });
      await load();
    } catch {
      toast({ title: "Something went wrong", variant: "error" });
    } finally {
      setBusyId(null);
    }
  }

  function closeRejectDialog() {
    setRejectTarget(null);
    setReason("");
  }

  async function confirmReject() {
    if (!rejectTarget) return;
    setBusyId(rejectTarget._id);
    try {
      await apiFetch(`/events/${rejectTarget._id}/review`, {
        method: "PATCH",
        body: JSON.stringify({ approve: false, reason: reason || undefined }),
      });
      toast({ title: "Event rejected", description: rejectTarget.title });
      closeRejectDialog();
      await load();
    } catch {
      toast({ title: "Something went wrong", variant: "error" });
    } finally {
      setBusyId(null);
    }
  }

  if (events === null) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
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
                    onClick={() => approve(event)}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    disabled={busyId === event._id}
                    onClick={() => setRejectTarget(event)}
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={!!rejectTarget}
        onOpenChange={(o) => {
          if (!o) closeRejectDialog();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject event</DialogTitle>
            <DialogDescription>
              {rejectTarget?.title} will be sent back to the organizer. You
              can add a reason (optional).
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col gap-1.5">
            <Label htmlFor="reject-event-reason">Rejection reason</Label>
            <Textarea
              id="reject-event-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="rounded-full" />}>
              Cancel
            </DialogClose>
            <Button
              className="rounded-full"
              disabled={busyId === rejectTarget?._id}
              onClick={confirmReject}
            >
              Confirm reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
