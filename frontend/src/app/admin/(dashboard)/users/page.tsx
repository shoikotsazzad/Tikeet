"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface UserRow {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

const ROLES: UserRole[] = ["customer", "organizer", "staff", "moderator", "admin"];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setUsers(await apiFetch("/users"));
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleActive(user: UserRow) {
    setBusyId(user._id);
    try {
      await apiFetch(`/users/${user._id}/active`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function changeRole(user: UserRow, role: UserRole) {
    setBusyId(user._id);
    try {
      await apiFetch(`/users/${user._id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (users === null) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left text-muted-foreground">
          <tr>
            <th className="px-4 py-2 font-medium">Name</th>
            <th className="px-4 py-2 font-medium">Email</th>
            <th className="px-4 py-2 font-medium">Role</th>
            <th className="px-4 py-2 font-medium">Status</th>
            <th className="px-4 py-2 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id} className="border-t border-border">
              <td className="px-4 py-2">{user.name}</td>
              <td className="px-4 py-2 text-muted-foreground">
                {user.email}
              </td>
              <td className="px-4 py-2">
                <select
                  className="rounded-md border border-input bg-transparent px-2 py-1 text-sm"
                  value={user.role}
                  disabled={busyId === user._id}
                  onChange={(e) =>
                    changeRole(user, e.target.value as UserRole)
                  }
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-2">
                <Badge
                  className={
                    user.isActive
                      ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300"
                      : "bg-neutral-100 text-neutral-800 hover:bg-neutral-100 dark:bg-neutral-800 dark:text-neutral-300"
                  }
                >
                  {user.isActive ? "Active" : "Suspended"}
                </Badge>
              </td>
              <td className="px-4 py-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full"
                  disabled={busyId === user._id}
                  onClick={() => toggleActive(user)}
                >
                  {user.isActive ? "Suspend" : "Reactivate"}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
