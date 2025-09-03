
import { getActivities } from "@/lib/activity";
import { getAnnouncements } from "@/lib/announcements";
import { getAttendanceSummary } from "@/lib/attendance";
import { getEvents } from "@/lib/events";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { endOfDay } from "date-fns";

export default async function DashboardPage() {
  const [activities, announcements, events, attendanceSummary] = await Promise.all([
    getActivities(),
    getAnnouncements(),
    getEvents(),
    getAttendanceSummary(new Date(), endOfDay(new Date())),
  ]);

  return <DashboardClient 
    activities={activities}
    announcements={announcements}
    events={events}
    attendanceSummary={attendanceSummary}
  />;
}
