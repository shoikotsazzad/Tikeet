import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { dashboardPathForRole } from "@/lib/types";
import { DashboardShell } from "@/components/DashboardShell";

const NAV = [
  { href: "/organizer/dashboard", label: "Overview", icon: "LayoutDashboard" },
  { href: "/organizer/dashboard/events/new", label: "New Event", icon: "CalendarPlus" },
  { href: "/organizer/dashboard/orders", label: "Orders", icon: "ClipboardList" },
  { href: "/organizer/dashboard/attendees", label: "Attendees", icon: "Users" },
  { href: "/organizer/dashboard/sales", label: "Sales & Revenue", icon: "TrendingUp" },
  { href: "/organizer/dashboard/staff", label: "Staff", icon: "UserCog" },
  { href: "/organizer/dashboard/payouts", label: "Payouts", icon: "Wallet" },
  { href: "/organizer/dashboard/profile", label: "Profile", icon: "Building2" },
] as const;

export default async function OrganizerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/organizer/login");
  if (user.role !== "organizer") redirect(dashboardPathForRole(user.role));

  return (
    <DashboardShell
      roleLabel="Organizer Dashboard"
      navItems={NAV}
      user={{ name: user.name, role: user.role }}
    >
      {children}
    </DashboardShell>
  );
}
