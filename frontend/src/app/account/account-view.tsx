"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch, resolveImageUrl } from "@/lib/api";
import type { OrderSummary, TicketSummary } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { TicketQr } from "./ticket-qr";

export function AccountView({
  name,
  email,
  role,
}: {
  name: string;
  email: string;
  role: string;
}) {
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [tickets, setTickets] = useState<TicketSummary[] | null>(null);

  useEffect(() => {
    apiFetch("/orders/mine").then(setOrders);
    apiFetch("/tickets/mine").then(setTickets);
  }, []);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12 sm:px-10">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        Hi, {name.split(" ")[0]}
      </h1>
      <p className="mt-1 text-muted-foreground">
        Your tickets and order history.
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Profile</h2>
        <Card className="mt-4">
          <CardContent className="grid grid-cols-1 gap-3 pt-6 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted-foreground">Name</p>
              <p className="font-medium">{name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="font-medium">{email}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Account type</p>
              <p className="font-medium capitalize">{role}</p>
            </div>
          </CardContent>
        </Card>
      </section>

      <section id="tickets" className="mt-10 scroll-mt-24">
        <h2 className="text-lg font-semibold">My Tickets</h2>
        {tickets === null ? (
          <p className="mt-3 text-sm text-muted-foreground">Loading…</p>
        ) : tickets.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No tickets yet — once an order is verified, tickets show up here.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {tickets.map((ticket) => (
              <Card key={ticket._id}>
                <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{ticket.event.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {ticket.event.venue} ·{" "}
                      {new Date(ticket.event.startDate).toLocaleDateString(
                        "en-US",
                        { month: "short", day: "numeric", year: "numeric" },
                      )}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {ticket.ticketCode}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={ticket.status} />
                    {ticket.status === "valid" && (
                      <TicketQr ticketCode={ticket.ticketCode} />
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">My Orders</h2>
        {orders === null ? (
          <p className="mt-3 text-sm text-muted-foreground">Loading…</p>
        ) : orders.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No orders yet.{" "}
            <Link href="/events" className="text-primary hover:underline">
              Browse events
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {orders.map((order) => (
              <Card key={order._id}>
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                    {order.event.bannerImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={resolveImageUrl(order.event.bannerImage)}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{order.event.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.ticketTypeName} × {order.quantity} — ৳
                      {order.totalPrice.toLocaleString()}
                    </p>
                    {order.status === "rejected" && order.rejectionReason && (
                      <p className="mt-1 text-sm text-destructive">
                        {order.rejectionReason}
                      </p>
                    )}
                  </div>
                  <StatusBadge status={order.status} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
