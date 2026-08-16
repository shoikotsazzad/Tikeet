"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import type { OrganizationPayoutBalance } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  SortableTableHead,
  type SortDirection,
} from "@/components/ui/table";

type SortKey = "name" | "outstandingBalance";

export default function PaymentsPage() {
  const { toast } = useToast();
  const [balances, setBalances] = useState<OrganizationPayoutBalance[] | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("outstandingBalance");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");
  const [target, setTarget] = useState<OrganizationPayoutBalance | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function load() {
    apiFetch("/payouts").then(setBalances);
  }

  useEffect(() => {
    load();
  }, []);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const sortedBalances = useMemo(() => {
    if (!balances) return [];
    return [...balances].sort((a, b) => {
      const cmp =
        sortKey === "name"
          ? a.organization.name.localeCompare(b.organization.name)
          : a.outstandingBalance - b.outstandingBalance;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [balances, sortKey, sortDir]);

  function closeDialog() {
    setTarget(null);
    setAmount("");
    setNote("");
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!target) return;
    setError(null);
    setSaving(true);
    try {
      await apiFetch("/payouts", {
        method: "POST",
        body: JSON.stringify({
          organizationId: target.organization._id,
          amount: Number(amount),
          note: note || undefined,
        }),
      });
      toast({
        title: "Payout recorded",
        description: `৳${amount} to ${target.organization.name}`,
        variant: "success",
      });
      closeDialog();
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Payments & Payouts</h2>

      {balances === null ? (
        <Skeleton className="mt-4 h-64 w-full" />
      ) : (
        <div className="mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <SortableTableHead
                  direction={sortKey === "name" ? sortDir : null}
                  onClick={() => toggleSort("name")}
                >
                  Organization
                </SortableTableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Net Earned</TableHead>
                <TableHead>Paid</TableHead>
                <SortableTableHead
                  direction={sortKey === "outstandingBalance" ? sortDir : null}
                  onClick={() => toggleSort("outstandingBalance")}
                >
                  Outstanding
                </SortableTableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedBalances.map((b) => (
                <TableRow key={b.organization._id}>
                  <TableCell>{b.organization.name}</TableCell>
                  <TableCell>৳{b.totalRevenue.toLocaleString()}</TableCell>
                  <TableCell>৳{b.commission.toLocaleString()}</TableCell>
                  <TableCell>৳{b.netEarned.toLocaleString()}</TableCell>
                  <TableCell>৳{b.alreadyPaid.toLocaleString()}</TableCell>
                  <TableCell className="font-medium text-primary">
                    ৳{b.outstandingBalance.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      disabled={b.outstandingBalance <= 0}
                      onClick={() => setTarget(b)}
                    >
                      Record payout
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={!!target}
        onOpenChange={(o) => {
          if (!o) closeDialog();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record payout</DialogTitle>
            <DialogDescription>
              {target?.organization.name} — outstanding balance ৳
              {target?.outstandingBalance.toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="amount">Amount (৳)</Label>
              <Input
                id="amount"
                type="number"
                min={1}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="note">Note (optional)</Label>
              <Textarea
                id="note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" className="rounded-full" />}>
                Cancel
              </DialogClose>
              <Button type="submit" disabled={saving} className="rounded-full">
                {saving ? "Recording…" : "Record payout"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
