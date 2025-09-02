import { getActivities } from "@/lib/activity";
import { AdminDashboard } from "./admin-dashboard";

export async function AdminDashboardWrapper() {
    const activities = await getActivities();
    return <AdminDashboard activities={activities} />;
}
