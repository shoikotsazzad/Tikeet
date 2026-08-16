import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { dashboardPathForRole } from "@/lib/types";
import { DashboardShell } from "@/components/DashboardShell";

const NAV = [
  { href: "/staff", label: "Scanner", icon: "QrCode" },
  { href: "/staff#history", label: "Check-In History", icon: "History" },
] as const;

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/staff/login");
  if (user.role !== "staff") redirect(dashboardPathForRole(user.role));

  return (
    <DashboardShell
      roleLabel="Staff Scanner"
      navItems={NAV}
      user={{ name: user.name, role: user.role }}
    >
      {children}
    </DashboardShell>
  );
}
