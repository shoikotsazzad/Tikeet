"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { OrganizationStats } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function SalesPage() {
  const [stats, setStats] = useState<OrganizationStats | null>(null);

  useEffect(() => {
    apiFetch("/orders/organization/stats").then(setStats);
  }, []);

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        Sales & Revenue
      </h1>

      {stats === null ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="mt-1 font-heading text-2xl font-semibold">
                  ৳{stats.totalRevenue.toLocaleString()}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Tickets Sold</p>
                <p className="mt-1 font-heading text-2xl font-semibold">
                  {stats.ticketsSold}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Orders</p>
                <p className="mt-1 font-heading text-2xl font-semibold">
                  {stats.orderCount}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold">Revenue by Day</h2>
            {stats.revenueByDay.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No verified sales yet.
              </p>
            ) : (
              <div className="mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Revenue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.revenueByDay.map((row) => (
                      <TableRow key={row.date}>
                        <TableCell>{row.date}</TableCell>
                        <TableCell>৳{row.revenue.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
