"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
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

interface UserRow {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

const ROLES: UserRole[] = ["customer", "organizer", "staff", "moderator", "admin"];

type SortKey = "name" | "role";

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");

  async function load() {
    setUsers(await apiFetch("/users"));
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

  const visibleUsers = useMemo(() => {
    if (!users) return [];
    const filtered = search.trim()
      ? users.filter(
          (u) =>
            u.name.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase()),
        )
      : users;
    const sorted = [...filtered].sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey]);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [users, search, sortKey, sortDir]);

  async function toggleActive(user: UserRow) {
    setBusyId(user._id);
    try {
      await apiFetch(`/users/${user._id}/active`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      toast({
        title: user.isActive ? "User suspended" : "User reactivated",
        description: user.name,
      });
      await load();
    } catch {
      toast({ title: "Something went wrong", variant: "error" });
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
      toast({
        title: "Role updated",
        description: `${user.name} → ${role}`,
        variant: "success",
      });
      await load();
    } catch {
      toast({ title: "Something went wrong", variant: "error" });
    } finally {
      setBusyId(null);
    }
  }

  if (users === null) {
    return <Skeleton className="h-64 w-full" />;
  }

  return (
    <div>
      <Input
        placeholder="Search by name or email…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 max-w-sm"
      />
      <Table>
        <TableHeader>
          <TableRow>
            <SortableTableHead
              direction={sortKey === "name" ? sortDir : null}
              onClick={() => toggleSort("name")}
            >
              Name
            </SortableTableHead>
            <TableHead>Email</TableHead>
            <SortableTableHead
              direction={sortKey === "role" ? sortDir : null}
              onClick={() => toggleSort("role")}
            >
              Role
            </SortableTableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleUsers.map((user) => (
            <TableRow key={user._id}>
              <TableCell>{user.name}</TableCell>
              <TableCell className="text-muted-foreground">
                {user.email}
              </TableCell>
              <TableCell>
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
              </TableCell>
              <TableCell>
                <Badge
                  className={
                    user.isActive
                      ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300"
                      : "bg-neutral-100 text-neutral-800 hover:bg-neutral-100 dark:bg-neutral-800 dark:text-neutral-300"
                  }
                >
                  {user.isActive ? "Active" : "Suspended"}
                </Badge>
              </TableCell>
              <TableCell>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-full"
                  disabled={busyId === user._id}
                  onClick={() => toggleActive(user)}
                >
                  {user.isActive ? "Suspend" : "Reactivate"}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
