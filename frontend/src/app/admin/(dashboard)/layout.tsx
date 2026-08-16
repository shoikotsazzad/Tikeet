import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { dashboardPathForRole } from "@/lib/types";
import { DashboardShell } from "@/components/DashboardShell";

const NAV = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard" },
  { href: "/admin/organizations", label: "Organizations", icon: "Building2" },
  { href: "/admin/events", label: "Events", icon: "CalendarDays" },
  { href: "/admin/users", label: "Users", icon: "Users" },
  { href: "/admin/moderators", label: "Moderators", icon: "UserCheck" },
  { href: "/admin/payments", label: "Payments & Payouts", icon: "Wallet" },
  { href: "/admin/categories", label: "Categories", icon: "Tags" },
  { href: "/admin/audit-logs", label: "Audit Log", icon: "ScrollText" },
  { href: "/admin/settings", label: "Settings", icon: "Settings" },
] as const;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect(dashboardPathForRole(user.role));

  return (
    <DashboardShell
      roleLabel="Admin Panel"
      navItems={NAV}
      user={{ name: user.name, role: user.role }}
    >
      {children}
    </DashboardShell>
  );
}
