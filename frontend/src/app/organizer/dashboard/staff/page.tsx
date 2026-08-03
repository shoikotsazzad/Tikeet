"use client";

import { useEffect, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type { EventSummary } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface StaffMember {
  _id: string;
  name: string;
  email: string;
  isActive: boolean;
  assignedEvents: { _id: string; title: string }[];
}

export default function OrganizerStaffPage() {
  const [staff, setStaff] = useState<StaffMember[] | null>(null);
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const [staffData, eventsData] = await Promise.all([
      apiFetch("/users/staff"),
      apiFetch("/events/mine"),
    ]);
    setStaff(staffData);
    setEvents(eventsData);
  }

  useEffect(() => {
    load();
  }, []);

  function toggleEvent(id: string) {
    setSelectedEvents((ids) =>
      ids.includes(id) ? ids.filter((e) => e !== id) : [...ids, id],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await apiFetch("/users/staff", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password,
          eventIds: selectedEvents,
        }),
      });
      setName("");
      setEmail("");
      setPassword("");
      setSelectedEvents([]);
      await load();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Something went wrong",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div>
        <h2 className="text-lg font-semibold">Staff</h2>
        {staff === null ? (
          <p className="mt-3 text-sm text-muted-foreground">Loading…</p>
        ) : staff.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No staff added yet.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {staff.map((s) => (
              <Card key={s._id}>
                <CardContent className="pt-6">
                  <p className="font-medium">{s.name}</p>
                  <p className="text-sm text-muted-foreground">{s.email}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Assigned to:{" "}
                    {s.assignedEvents.length > 0
                      ? s.assignedEvents.map((e) => e.title).join(", ")
                      : "No events yet"}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold">Add Staff</h2>
        <Card className="mt-4">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="staffName">Name</Label>
                <Input
                  id="staffName"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="staffEmail">Email</Label>
                <Input
                  id="staffEmail"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="staffPassword">Temporary password</Label>
                <Input
                  id="staffPassword"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Assign to events</Label>
                <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
                  {events.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Create an event first.
                    </p>
                  ) : (
                    events.map((event) => (
                      <label
                        key={event._id}
                        className="flex items-center gap-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={selectedEvents.includes(event._id)}
                          onChange={() => toggleEvent(event._id)}
                        />
                        {event.title}
                      </label>
                    ))
                  )}
                </div>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button
                type="submit"
                disabled={saving}
                className="h-10 rounded-full"
              >
                {saving ? "Adding…" : "Add staff"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
