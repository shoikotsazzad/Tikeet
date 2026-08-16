"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Payout, PayoutBalance } from "@/lib/types";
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

interface PayoutResponse extends PayoutBalance {
  history: Payout[];
}

export default function PayoutsPage() {
  const [data, setData] = useState<PayoutResponse | null>(null);

  useEffect(() => {
    apiFetch("/payouts/organization").then(setData);
  }, []);

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        Payout History
      </h1>

      {data === null ? (
        <Skeleton className="mt-6 h-40 w-full" />
      ) : (
        <>
          <Card className="mt-6">
            <CardContent className="grid grid-cols-2 gap-4 pt-6 sm:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="mt-1 font-heading text-xl font-semibold">
                  ৳{data.totalRevenue.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Commission ({data.commissionRatePercent}%)
                </p>
                <p className="mt-1 font-heading text-xl font-semibold">
                  ৳{data.commission.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Net Earned</p>
                <p className="mt-1 font-heading text-xl font-semibold">
                  ৳{data.netEarned.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Already Paid</p>
                <p className="mt-1 font-heading text-xl font-semibold">
                  ৳{data.alreadyPaid.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Outstanding Balance
                </p>
                <p className="mt-1 font-heading text-xl font-semibold text-primary">
                  ৳{data.outstandingBalance.toLocaleString()}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="mt-8">
            <h2 className="text-lg font-semibold">Payout Records</h2>
            {data.history.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No payouts recorded yet.
              </p>
            ) : (
              <div className="mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Note</TableHead>
                      <TableHead>Recorded By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.history.map((p) => (
                      <TableRow key={p._id}>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>৳{p.amount.toLocaleString()}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {p.note ?? "—"}
                        </TableCell>
                        <TableCell>{p.paidBy.name}</TableCell>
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
