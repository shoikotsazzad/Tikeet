"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { OrderSummary } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";

interface OrganizerOrder extends OrderSummary {
  customer: { _id: string; name: string; email: string };
}

export default function OrganizerOrdersPage() {
  const [orders, setOrders] = useState<OrganizerOrder[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    const data = await apiFetch("/orders/organization");
    setOrders(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleVerify(id: string, approve: boolean) {
    setBusyId(id);
    try {
      const reason = approve
        ? undefined
        : (window.prompt("Rejection reason (optional):") ?? undefined);
      await apiFetch(`/orders/${id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ approve, reason }),
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  const pending = orders?.filter((o) => o.status === "pending_payment") ?? [];
  const resolved = orders?.filter((o) => o.status !== "pending_payment") ?? [];

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        Orders
      </h1>
      {orders === null ? (
        <div className="mt-6 flex flex-col gap-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-10">
      <div>
        <h2 className="text-lg font-semibold">Pending Verification</h2>
        {pending.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Nothing waiting on you.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {pending.map((order) => (
              <Card key={order._id}>
                <CardContent className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{order.event.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.customer.name} ({order.customer.email})
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {order.ticketTypeName} × {order.quantity} — ৳
                      {order.totalPrice.toLocaleString()}
                    </p>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      TrxID: {order.trxId}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="rounded-full"
                      disabled={busyId === order._id}
                      onClick={() => handleVerify(order._id, true)}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      disabled={busyId === order._id}
                      onClick={() => handleVerify(order._id, false)}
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

      <div>
        <h2 className="text-lg font-semibold">History</h2>
        {resolved.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {resolved.map((order) => (
              <Card key={order._id}>
                <CardContent className="flex items-center justify-between pt-6">
                  <div>
                    <p className="font-medium">{order.event.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.customer.name} — {order.ticketTypeName} ×{" "}
                      {order.quantity}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
        </div>
      )}
    </div>
  );
}
