import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { dashboardPathForRole } from "@/lib/types";
import { StaffScannerView } from "./staff-scanner-view";

export default async function StaffScannerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/staff/login");
  if (user.role !== "staff") redirect(dashboardPathForRole(user.role));

  return (
    <StaffScannerView
      assignedEvents={(user.assignedEvents ?? []).map((e) => ({
        _id: e._id,
        title: e.title,
        venue: e.venue,
      }))}
    />
  );
}
