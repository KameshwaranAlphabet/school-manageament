import { getActivities } from "@/lib/activity";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export default async function DashboardPage() {
  const activities = await getActivities();

  return <DashboardClient activities={activities} />;
}
