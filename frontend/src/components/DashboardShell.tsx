"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Building2,
  CalendarDays,
  Users,
  ScrollText,
  CalendarPlus,
  ClipboardList,
  UserCog,
  QrCode,
  History,
  TrendingUp,
  Wallet,
  UserCheck,
  Tags,
  Settings,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Server layouts pass icon names (plain strings) rather than icon
// components — component/function references can't cross the RSC
// server→client serialization boundary.
const ICONS = {
  LayoutDashboard,
  Building2,
  CalendarDays,
  Users,
  ScrollText,
  CalendarPlus,
  ClipboardList,
  UserCog,
  QrCode,
  History,
  TrendingUp,
  Wallet,
  UserCheck,
  Tags,
  Settings,
};

export type DashboardIconName = keyof typeof ICONS;

interface NavItem {
  href: string;
  label: string;
  icon: DashboardIconName;
}

interface DashboardShellProps {
  roleLabel: string;
  navItems: readonly NavItem[];
  user: { name: string; role: string };
  children: React.ReactNode;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function isActive(pathname: string, href: string) {
  if (href === "/admin" || href === "/moderator" || href === "/organizer/dashboard" || href === "/staff") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardShell({
  roleLabel,
  navItems,
  user,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await apiFetch("/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const sidebarContent = (
    <>
      <Link
        href="/"
        className="flex items-center gap-2 px-4 py-5 font-heading text-lg font-semibold tracking-tight text-sidebar-foreground"
      >
        <Image
          src="/logo.png"
          alt="Tikeet"
          width={28}
          height={28}
          className="size-7 rounded-full"
        />
        {roleLabel}
      </Link>

      <nav className="flex flex-1 flex-col gap-1 px-2">
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = ICONS[item.icon];
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2.5 rounded-lg border-l-2 px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-transparent text-sidebar-foreground/70 hover:bg-sidebar-accent/10 hover:text-sidebar-foreground"
              }`}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-sidebar-accent/10"
            render={<button type="button" />}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
              {initials(user.name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-sidebar-foreground">
                {user.name}
              </span>
              <span className="block truncate text-xs text-sidebar-foreground/60 capitalize">
                {user.role}
              </span>
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start">
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );

  return (
    <div className="flex flex-1">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        {sidebarContent}
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-16 z-40 flex items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-3 md:hidden">
        <span className="font-heading text-sm font-semibold text-sidebar-foreground">
          {roleLabel}
        </span>
        <button
          type="button"
          aria-label="Toggle menu"
          className="text-sidebar-foreground"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 top-[7.25rem] z-30 flex flex-col bg-sidebar md:hidden">
          {sidebarContent}
        </div>
      )}

      <div className="min-w-0 flex-1 pt-[7.25rem] md:pt-0">
        <main className="mx-auto w-full max-w-6xl px-6 py-8 sm:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
