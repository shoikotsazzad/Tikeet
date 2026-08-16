import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { dashboardPathForRole } from "@/lib/types";
import { DashboardShell } from "@/components/DashboardShell";

const NAV = [
  { href: "/moderator", label: "Overview", icon: "LayoutDashboard" },
  { href: "/moderator/organizations", label: "Organizations", icon: "Building2" },
  { href: "/moderator/events", label: "Events", icon: "CalendarDays" },
  { href: "/moderator/audit-logs", label: "Audit Log", icon: "ScrollText" },
] as const;

export default async function ModeratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/moderator/login");
  if (user.role !== "moderator") redirect(dashboardPathForRole(user.role));

  return (
    <DashboardShell
      roleLabel="Moderator Panel"
      navItems={NAV}
      user={{ name: user.name, role: user.role }}
    >
      {children}
    </DashboardShell>
  );
}
