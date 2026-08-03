import { getCurrentUser } from "@/lib/auth";
import { AnalyticsView } from "./analytics-view";

export default async function AdminOverviewPage() {
  const user = await getCurrentUser();

  if (user?.role !== "admin") {
    return (
      <p className="text-muted-foreground">
        Use the tabs above to review pending organizer verifications and
        event submissions.
      </p>
    );
  }

  return <AnalyticsView />;
}
