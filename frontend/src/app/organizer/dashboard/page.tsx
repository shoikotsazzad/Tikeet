"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type { EventSummary } from "@/lib/types";
import { formatEventDate, formatPriceRange } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";

export default function OrganizerOverviewPage() {
  const { toast } = useToast();
  const [events, setEvents] = useState<EventSummary[] | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  function load() {
    apiFetch("/events/mine").then(setEvents);
  }

  useEffect(() => {
    load();
  }, []);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/events/${deleteTarget._id}`, { method: "DELETE" });
      toast({ title: "Event deleted", description: deleteTarget.title });
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast({
        title: "Couldn't delete event",
        description: err instanceof ApiError ? err.message : undefined,
        variant: "error",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        Overview
      </h1>
      <div className="mt-6">
        {events === null ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : events.length === 0 ? (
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
        ) : (
          <div className="flex flex-col gap-3">
            {events.map((event) => {
              const soldTotal = event.ticketTypes.reduce(
                (n, t) => n + t.sold,
                0,
              );
              const capacityTotal = event.ticketTypes.reduce(
                (n, t) => n + t.quantity,
                0,
              );
              const canDelete = event.status !== "approved";
              return (
                <Card key={event._id} className="transition-shadow hover:shadow-md">
                  <CardContent className="flex flex-col gap-2 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                      href={`/organizer/dashboard/events/${event._id}`}
                      className="flex-1"
                    >
                      <p className="font-medium">{event.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatEventDate(event)} · {event.venue}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {soldTotal} / {capacityTotal} tickets sold ·{" "}
                        {formatPriceRange(event)}
                      </p>
                    </Link>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={event.status} />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={!canDelete}
                        title={
                          canDelete
                            ? "Delete event"
                            : "Live events can only be removed by an admin"
                        }
                        onClick={() => setDeleteTarget(event)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => {
          if (!o) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete event</DialogTitle>
            <DialogDescription>
              This permanently deletes &ldquo;{deleteTarget?.title}&rdquo;.
              This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="rounded-full" />}>
              Cancel
            </DialogClose>
            <Button
              variant="destructive"
              className="rounded-full"
              disabled={deleting}
              onClick={confirmDelete}
            >
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
