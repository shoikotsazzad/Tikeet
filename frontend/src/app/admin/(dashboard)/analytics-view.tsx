"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface Analytics {
  totalUsers: number;
  totalOrganizations: number;
  verifiedOrganizations: number;
  totalEvents: number;
  approvedEvents: number;
  pendingEvents: number;
  totalOrders: number;
  verifiedOrders: number;
  totalRevenue: number;
}

export function AnalyticsView() {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    apiFetch("/admin/analytics").then(setData);
  }, []);

  if (!data) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  const stats = [
    { label: "Total Users", value: data.totalUsers },
    {
      label: "Organizations",
      value: `${data.verifiedOrganizations} / ${data.totalOrganizations} verified`,
    },
    {
      label: "Events",
      value: `${data.approvedEvents} / ${data.totalEvents} approved`,
    },
    { label: "Pending Event Reviews", value: data.pendingEvents },
    {
      label: "Orders",
      value: `${data.verifiedOrders} / ${data.totalOrders} verified`,
    },
    { label: "Total Revenue", value: `৳${data.totalRevenue.toLocaleString()}` },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="mt-1 font-heading text-2xl font-semibold">
              {stat.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
