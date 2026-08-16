"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

interface AuditLogRow {
  _id: string;
  actor: { _id: string; name: string; email: string; role: string };
  action: string;
  targetType?: string;
  targetId?: string;
  notes?: string;
  createdAt: string;
}

export function AuditLogView() {
  const [logs, setLogs] = useState<AuditLogRow[] | null>(null);

  useEffect(() => {
    apiFetch("/admin/audit-logs").then(setLogs);
  }, []);

  if (logs === null) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (logs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No audit entries yet.</p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>When</TableHead>
          <TableHead>Actor</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>Notes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map((log) => (
          <TableRow key={log._id}>
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {new Date(log.createdAt).toLocaleString()}
            </TableCell>
            <TableCell>{log.actor?.name ?? "—"}</TableCell>
            <TableCell>{log.action}</TableCell>
            <TableCell className="text-muted-foreground">
              {log.notes ?? "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
