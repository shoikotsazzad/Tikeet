"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";

interface TicketRow {
  _id: string;
  ticketCode: string;
  attendeeName?: string;
  status: "valid" | "checked_in" | "void";
  checkedInAt?: string;
}

export function AttendeesList({ eventId }: { eventId: string }) {
  const [tickets, setTickets] = useState<TicketRow[] | null>(null);

  useEffect(() => {
    apiFetch(`/tickets/event/${eventId}`).then(setTickets);
  }, [eventId]);

  return (
    <div>
      <h2 className="text-lg font-semibold">Attendees</h2>
      {tickets === null ? (
        <p className="mt-3 text-sm text-muted-foreground">Loading…</p>
      ) : tickets.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          No tickets issued yet.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-2 font-medium">Attendee</th>
                <th className="px-4 py-2 font-medium">Ticket Code</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Checked In</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket._id} className="border-t border-border">
                  <td className="px-4 py-2">{ticket.attendeeName ?? "—"}</td>
                  <td className="px-4 py-2 font-mono text-xs">
                    {ticket.ticketCode}
                  </td>
                  <td className="px-4 py-2">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">
                    {ticket.checkedInAt
                      ? new Date(ticket.checkedInAt).toLocaleString()
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
