"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface AuditLogRow {
  _id: string;
  actor: { _id: string; name: string; email: string; role: string };
  action: string;
  targetType?: string;
  targetId?: string;
  notes?: string;
  createdAt: string;
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogRow[] | null>(null);

  useEffect(() => {
    apiFetch("/admin/audit-logs").then(setLogs);
  }, []);

  if (logs === null) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (logs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No audit entries yet.</p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left text-muted-foreground">
          <tr>
            <th className="px-4 py-2 font-medium">When</th>
            <th className="px-4 py-2 font-medium">Actor</th>
            <th className="px-4 py-2 font-medium">Action</th>
            <th className="px-4 py-2 font-medium">Notes</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log._id} className="border-t border-border">
              <td className="px-4 py-2 whitespace-nowrap text-muted-foreground">
                {new Date(log.createdAt).toLocaleString()}
              </td>
              <td className="px-4 py-2">{log.actor?.name ?? "—"}</td>
              <td className="px-4 py-2">{log.action}</td>
              <td className="px-4 py-2 text-muted-foreground">
                {log.notes ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
